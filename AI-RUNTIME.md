# PlanetBintang AI Script Runtime

Dashboard: https://planetbintang.github.io/.L/ai-runtime/

## What it does
- Keeps editable script drafts in the current browser's local storage.
- Downloads the Python script for committing to the repository.
- Runs the committed, approved Hugging Face sample through GitHub Actions.
- Publishes the model response in the Actions run summary and as a short-lived artifact.
- Displays the latest public workflow status in the dashboard.

## First-time setup
1. In GitHub, open Settings → Secrets and variables → Actions.
2. Create a repository secret named `HF_TOKEN` with a Hugging Face token that has permission to call Inference Providers.
3. Confirm `ai-runtime/scripts/hf_chat.py` is committed to branch `io`.
4. Open Actions → PlanetBintang AI Script Runtime → Run workflow.
5. Open the run summary to read the model response; download the artifact for the raw output/log.

## Important execution boundary
GitHub Pages is static hosting; it cannot run Python or install packages on the visitor's device/server. The dashboard therefore uses GitHub Actions as the execution runner. The browser editor saves a local draft only; it does not upload arbitrary code or execute it. To run edited code, review and commit it to the approved script path first. The workflow deliberately executes only that fixed repository path, with a 10-minute job timeout.

Never put `HF_TOKEN` in HTML, JavaScript, Python source, or a public commit. API usage is billed/limited by the selected Hugging Face Inference Provider.
