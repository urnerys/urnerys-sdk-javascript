import fs from "node:fs";

export function githubBuildId(): string | undefined {
  const { GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT } = process.env;
  return GITHUB_RUN_ID && GITHUB_RUN_ATTEMPT ? `github-run-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}` : undefined;
}

export function githubCommit(): string | undefined {
  return process.env.GITHUB_SHA;
}

function isPullRequestEvent(): boolean {
  const { GITHUB_EVENT_NAME } = process.env;
  return GITHUB_EVENT_NAME === "pull_request" || GITHUB_EVENT_NAME === "pull_request_target";
}

/*
 * On pull request events, `GITHUB_REF_NAME` is the merge ref (e.g. `42/merge`), not the branch.
 */
export function githubBranch(): string | undefined {
  const { GITHUB_HEAD_REF, GITHUB_REF_NAME, GITHUB_REF_TYPE } = process.env;
  if (isPullRequestEvent()) {
    return GITHUB_HEAD_REF || undefined;
  }

  if (GITHUB_REF_TYPE !== "branch") {
    return undefined;
  }

  return GITHUB_REF_NAME || undefined;
}

export function githubChangeRequest(): string | undefined {
  const { GITHUB_EVENT_PATH } = process.env;
  if (!isPullRequestEvent() || !GITHUB_EVENT_PATH) {
    return undefined;
  }

  try {
    const event = JSON.parse(fs.readFileSync(GITHUB_EVENT_PATH, "utf8")) as { pull_request?: { number?: unknown } };
    const number = event.pull_request?.number;
    return typeof number === "number" ? String(number) : undefined;
  } catch (e) {
    console.warn(`[urnerys] Failed to read the pull request number from ${GITHUB_EVENT_PATH}:`, (e as Error).message);
    return undefined;
  }
}

/**
 * Requests an OIDC token for the given audience from GitHub Actions.
 * Returns `undefined` when the job has no `id-token: write` permission.
 */
export async function fetchGithubOidcToken(audience: string): Promise<string | undefined> {
  const requestUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;

  if (!requestUrl || !requestToken) {
    return undefined;
  }

  const url = new URL(requestUrl);
  url.searchParams.set("audience", audience);

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${requestToken}` },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch OIDC token: ${response.status}`);
  }

  const { value } = (await response.json()) as { value: string };
  return value;
}
