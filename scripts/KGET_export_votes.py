import subprocess
import logging
import sys
from pathlib import Path

# ---------------------- Configuration ----------------------
URL = "https://engage.digitaljoy.media/s/api/v1/open/poll/active?token=d59ea1437a558b19ea7630b5e36c5d35&output=xml"  # target URL here
OUTPUT_FILE = "C:/Users/sbfjs/development/scripts/output.txt"
CURL_TIMEOUT = 30                       # Seconds
LOG_FILE = "C:/Users/sbfjs/development/scripts/file_download.log"         # Log file path
# -----------------------------------------------------------

# Setup logging
logging.basicConfig(
    filename=LOG_FILE,
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

def log_and_print(message, level="info"):
    getattr(logging, level)(message)
    print(message)

def download_file(url, output_path):
    log_and_print(f"Starting download from URL: {url}")
    try:
        result = subprocess.run(
            ["curl", "-sS", "--fail", "--max-time", str(CURL_TIMEOUT), url],
            capture_output=True,
            text=True,
            check=True
        )
        log_and_print("Download successful.")
        return result.stdout
    except subprocess.CalledProcessError as e:
        log_and_print(f"Download failed: {e.stderr.strip()}", level="error")
        sys.exit(1)

def write_to_file(content, output_path):
    log_and_print(f"Writing content to file: {output_path}")
    try:
        Path(output_path).write_text(content, encoding="utf-8")
        log_and_print("File write successful.")
    except Exception as e:
        log_and_print(f"File write failed: {str(e)}", level="error")
        sys.exit(1)

def main():
    content = download_file(URL, OUTPUT_FILE)
    write_to_file(content, OUTPUT_FILE)
    log_and_print("Process completed successfully.")

if __name__ == "__main__":
    main()