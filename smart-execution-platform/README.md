# Smart Execution Platform

A simple job-queue platform: add multi-step jobs, run them in parallel by priority,
watch step progress, retries and failures, and re-queue failed jobs.

## Run
Open `index.html` in any modern browser. No install or server needed.

## Files
- index.html - page layout
- style.css  - styling (light/dark)
- script.js  - queue, scheduler and step execution logic

## Customize
In script.js, replace the setTimeout inside runStep() with real work (e.g. fetch calls).
Settings: MAX_RETRY and FAIL_RATE at the top of script.js.
