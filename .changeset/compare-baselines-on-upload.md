---
"@urnerys/playwright": minor
---

Compare images against the baseline as soon as they are uploaded

When the `baseline` option is set, Urnerys compares each image against that baseline right after its upload, so that the check at the end of the run finds the comparisons already done. Set it even when the build is checked elsewhere, e.g. by a separate GitHub Action. The `baseline` option no longer defaults to `production`, and `mode: "check"` and `mode: "promote"` now require it: the reporter throws on start when it is missing.
