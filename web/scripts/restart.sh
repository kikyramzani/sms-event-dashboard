#!/bin/sh
# Rebuild and restart the local production server on port 3210.
set -e
cd "$(dirname "$0")/.."
pnpm build 2>&1 | grep -E "rror|✓ Compiled" || true
pkill -f "next-server \(v15.5.4\)" || true
sleep 1
nohup pnpm start -p 3210 > /tmp/sms-next.log 2>&1 &
sleep 3
tail -1 /tmp/sms-next.log
