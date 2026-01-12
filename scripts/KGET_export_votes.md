## KGET_export_votes.py — Documentation

### Overview

- `KGET_export_votes.py` downloads the current active poll (XML) from a configured URL using `curl`, writes the response to a local file, and logs the process to a log file.

### What it does

1. Runs `curl` with timeout and fail-fast flags to fetch the URL.
2. If the request succeeds, captures the response text.
3. Writes the content to the configured output path.
4. Logs each step and any errors to a log file.

### Configuration

These constants are defined at the top of the script:

- **URL**: Source endpoint for the active poll XML. Ensure the token and parameters are valid and kept secure.
- **OUTPUT_FILE**: Absolute path where the downloaded content is saved (e.g., `C:/.../output.txt`).
- **CURL_TIMEOUT**: Maximum seconds to wait for the `curl` request.
- **LOG_FILE**: Absolute path for the log output (INFO and ERROR entries).

### Requirements

- **Python 3** (to run the script).
- **curl** must be installed and available on PATH (the script calls `curl` via `subprocess`).

### Usage

From the project root:

```bash
python scripts/KGET_export_votes.py
```

If you are on Windows PowerShell, the same command applies. Ensure the paths in the script (`OUTPUT_FILE`, `LOG_FILE`) exist or are writable.

### Output

- The fetched XML/text is saved to the file specified by `OUTPUT_FILE`.

### Logging

- Logs are written to `LOG_FILE` with timestamps and levels (INFO/ERROR).

### Error handling

- If the `curl` command fails, the script logs the error message and exits with a non-zero status.
- If writing the file fails, the script logs the exception and exits with a non-zero status.

### Customization

- Update `URL`, `OUTPUT_FILE`, `CURL_TIMEOUT`, and `LOG_FILE` to match your environment and needs. Avoid committing sensitive tokens; prefer environment variables or configuration files when possible.

### Scheduling (optional)

- You can schedule execution via Windows Task Scheduler or cron (on Unix-like systems) to fetch periodically.


