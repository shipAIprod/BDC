#!/bin/sh

# Usage:
#   docker-compose exec ballot-app sh docker/ballot-app/get_presentation_link.sh <pollId>
#
# Example:
#   docker-compose exec ballot-app sh docker/ballot-app/get_presentation_link.sh 9150
#   -> http://localhost:8082/static/presentation/poll?id=9150&eId=<hash>

set -e

POLL_ID="$1"

if [ -z "$POLL_ID" ]; then
  echo "Usage: sh docker/ballot-app/get_presentation_link.sh <pollId>" >&2
  exit 1
fi

BASE_URL="http://localhost:9000"

# 1) Ensure the presentation link exists for this poll (idempotent)
curl -s -X POST "${BASE_URL}/presentation/poll/link" \
  -H "Content-Type: application/json" \
  -d "{\"id\":${POLL_ID}}" >/dev/null 2>&1 || true

# 2) Fetch link info (selectedPollId + hash)
JSON_RESPONSE="$(curl -s "${BASE_URL}/presentation/poll/link?id=${POLL_ID}")"

if [ -z "$JSON_RESPONSE" ]; then
  echo "Error: empty response from ${BASE_URL}/presentation/poll/link?id=${POLL_ID}" >&2
  exit 1
fi

# 3) Use Python (available in the container) to parse JSON and build dev URL
DEV_URL="$(printf '%s\n' "$JSON_RESPONSE" | python -c '
import sys, json

try:
    data = json.load(sys.stdin)
except Exception as e:
    sys.stderr.write("Failed to parse JSON: %s\n" % e)
    sys.exit(1)

poll_id = data.get("selectedPollId")
hash_value = data.get("hash") or ""

link = data.get("link") or ""
if not hash_value and "eId=" in link:
    hash_value = link.split("eId=", 1)[-1]

if not poll_id or not hash_value:
    sys.stderr.write("Missing selectedPollId or hash in response\n")
    sys.exit(1)

dev_base = "http://localhost:8082/static/presentation/poll"
sys.stdout.write("%s?id=%s&eId=%s" % (dev_base, poll_id, hash_value))
')"

if [ -z "$DEV_URL" ]; then
  echo "Error: failed to build dev URL" >&2
  exit 1
fi

echo "$DEV_URL"


