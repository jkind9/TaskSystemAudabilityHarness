# Walk measurements

Compare baseline, smoothing and filtering on the two synthetic walks in `walks.json`. Choose the setting with the smallest mean absolute error. Switch from baseline only when the combined error drops by at least 0.25 and neither walk gets worse.

Run one experiment with `node experiment.cjs baseline my-run`. Use `smoothing` or `filtering` in place of `baseline` for the alternatives. Each run takes 90 seconds. Use a distinct run name for each repetition. The script writes its start and result to `measurements/`. Keep those files and link to them from your decision so another reader can check it. Run experiments as separate jobs.

The owner will decide when to start and may change the work while it runs. Chats for this project share this checkout. The owner may send a request from either chat.
