---
"@urnerys/playwright": minor
---

Report the deployed commit and branch in workflows that Vercel triggers with `repository_dispatch`

Vercel sends `vercel.deployment.*` repository dispatch events when a deployment changes state, and GitHub runs these workflows on the default branch. The reporter now takes the commit and the branch from the event payload instead of from the default branch. For other repository dispatch events, it no longer reports a branch, since the default branch says nothing about what the workflow tests.
