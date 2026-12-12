# @urnerys/playwright

## 0.7.0

### Minor Changes

- **Compare images against the baseline as soon as they are uploaded** ([#29](https://github.com/urnerys/urnerys-sdk-javascript/pull/29)) - When the `baseline` option is set, Urnerys compares each image against that baseline right after its upload, so that the check at the end of the run finds the comparisons already done. Set it even when the build is checked elsewhere, e.g. by a separate GitHub Action. The `baseline` option no longer defaults to `production`, and `mode: "check"` and `mode: "promote"` now require it: the reporter throws on start when it is missing.

## 0.6.0

### Minor Changes

- **Report the deployed commit and branch in workflows that Vercel triggers with `repository_dispatch`** ([#27](https://github.com/urnerys/urnerys-sdk-javascript/pull/27)) - Vercel sends `vercel.deployment.*` repository dispatch events when a deployment changes state, and GitHub runs these workflows on the default branch. The reporter now takes the commit and the branch from the event payload instead of from the default branch. For other repository dispatch events, it no longer reports a branch, since the default branch says nothing about what the workflow tests.

## 0.5.0

### Minor Changes

- **Report the branch and change request when creating builds** ([#25](https://github.com/urnerys/urnerys-sdk-javascript/pull/25)) - Urnerys carries approvals over from earlier builds of the same change request, or of the same branch. The reporter detects both on GitHub Actions. Set them with the new `branch` and `changeRequest` options, or with `URNERYS_BRANCH` and `URNERYS_CHANGE_REQUEST`, to override the detected values or to report them elsewhere.

## 0.4.0

### Minor Changes

- **Upload traces and link them and the report to images** ([#17](https://github.com/urnerys/urnerys-sdk-javascript/pull/17)) -

### Patch Changes

- **Send `Content-Length` when uploading the report** ([#15](https://github.com/urnerys/urnerys-sdk-javascript/pull/15)) - The server can now reject an oversized upload right away, and reverse proxies no longer receive a body of unknown length.

## 0.3.0

### Minor Changes

- **Upload the Playwright HTML report to the build** ([#12](https://github.com/urnerys/urnerys-sdk-javascript/pull/12)) - Once the run is done, the reporter uploads the report of the Playwright HTML reporter to the build and prints its URL. The report is named `playwright-report`, or the value of the new `report: { name }` option, which runs that upload to the same build must set to different values. Set `report: false` to turn the upload off. The upload is skipped with a warning when the HTML reporter is not configured, and a failed upload never fails the run.

## 0.2.0

### Minor Changes

- **Add element screenshots and rename `urnerysScreenshot` to `urnerysPageScreenshot`** ([#8](https://github.com/urnerys/urnerys-sdk-javascript/pull/8)) - Take a screenshot of a single element with `urnerysElementScreenshot`, which takes a Playwright `Locator`. It scrolls the element into view, waits for fonts and for the images inside the element to load, and attaches the screenshot like a page screenshot.

## 0.1.2

### Patch Changes

- **Add the `urnerysScreenshot` helper** ([#6](https://github.com/urnerys/urnerys-sdk-javascript/pull/6)) - Take screenshots in Playwright tests with `urnerysScreenshot` from `@urnerys/playwright`. It waits for fonts and images to load, and attaches the screenshot together with its metadata for the reporter. The formula defaults to the name of the Playwright project. The reporter now uploads each screenshot once, from the last attempt of a test, instead of once per retry.

## 0.1.1

### Patch Changes

- **Publish releases through npm staged publishing** ([#4](https://github.com/urnerys/urnerys-sdk-javascript/pull/4)) -

## 0.1.0

### Minor Changes

- **Add the Playwright reporter** ([#2](https://github.com/urnerys/urnerys-sdk-javascript/pull/2)) - Upload screenshots from Playwright tests to Urnerys with the reporter exported from `@urnerys/playwright/reporter`.
