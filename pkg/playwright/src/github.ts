import fs from "node:fs";

export function githubBuildId(): string | undefined {
  const { GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT } = process.env;
  return GITHUB_RUN_ID && GITHUB_RUN_ATTEMPT ? `github-run-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}` : undefined;
}

interface GithubOrigin {
  commit?: string;
  branch?: string;
  changeRequest?: string;
}

const VERCEL_DEPLOYMENT_EVENT_PREFIX = "vercel.deployment.";

export function githubOrigin(): GithubOrigin {
  const { GITHUB_EVENT_NAME, GITHUB_SHA, GITHUB_HEAD_REF, GITHUB_REF_NAME, GITHUB_REF_TYPE } = process.env;
  const commit = GITHUB_SHA || undefined;

  switch (GITHUB_EVENT_NAME) {
    /*
     * `GITHUB_REF_NAME` is the merge ref (e.g. `42/merge`), not the branch.
     */
    case "pull_request":
    case "pull_request_target": {
      const event = readEvent() as { pull_request?: { number?: unknown } } | undefined;
      const number = event?.pull_request?.number;
      return {
        commit,
        branch: GITHUB_HEAD_REF || undefined,
        changeRequest: typeof number === "number" ? String(number) : undefined,
      };
    }

    /*
     * GitHub runs these workflows on the default branch, whatever the dispatch is about, so the branch only comes from
     * a payload whose shape is known.
     */
    case "repository_dispatch": {
      return vercelDeploymentOrigin(readEvent()) ?? { commit };
    }

    default: {
      return { commit, branch: GITHUB_REF_TYPE === "branch" ? GITHUB_REF_NAME || undefined : undefined };
    }
  }
}

/*
 * Payload schema: https://github.com/vercel/repository-dispatch/blob/main/packages/repository-dispatch/src/data/common.ts
 */
function vercelDeploymentOrigin(event: unknown): GithubOrigin | undefined {
  const { action, client_payload } = (event ?? {}) as {
    action?: unknown;
    client_payload?: { git?: { sha?: unknown; ref?: unknown } };
  };
  if (typeof action !== "string" || !action.startsWith(VERCEL_DEPLOYMENT_EVENT_PREFIX)) {
    return undefined;
  }

  const { sha, ref } = client_payload?.git ?? {};
  return {
    commit: typeof sha === "string" && sha ? sha : undefined,
    branch: typeof ref === "string" ? ref.replace(/^refs\/heads\//, "") || undefined : undefined,
  };
}

function readEvent(): unknown {
  const { GITHUB_EVENT_PATH } = process.env;
  if (!GITHUB_EVENT_PATH) {
    return undefined;
  }

  try {
    return JSON.parse(fs.readFileSync(GITHUB_EVENT_PATH, "utf8"));
  } catch (e) {
    console.warn(`[urnerys] Failed to read the GitHub event from ${GITHUB_EVENT_PATH}:`, (e as Error).message);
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
