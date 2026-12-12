---
"@urnerys/playwright": minor
---

Report the branch and change request when creating builds

Urnerys carries approvals over from earlier builds of the same change request, or of the same branch. The reporter detects both on GitHub Actions. Set them with the new `branch` and `changeRequest` options, or with `URNERYS_BRANCH` and `URNERYS_CHANGE_REQUEST`, to override the detected values or to report them elsewhere.
