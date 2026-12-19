#!/bin/sh
# 비트코인 광장 배포 스크립트
#
#   export CLOUDFLARE_API_TOKEN=...        (또는 미리 `npx wrangler login` 해 두기)
#   sh deploy.sh            → 실제 배포
#   sh deploy.sh --dry-run  → 번들/설정만 검사 (크레덴셜 불필요)
set -e
cd "$(dirname "$0")"

# 이 작업 환경의 node 경로 (다른 환경이면 NODE_BIN 으로 지정)
if [ -d /workspace/tools/node-v22.14.0-linux-x64/bin ]; then
  PATH="${NODE_BIN:-/workspace/tools/node-v22.14.0-linux-x64/bin}:$PATH"
  export PATH
fi

if [ ! -d node_modules ]; then
  npm install --no-audit --no-fund
fi

exec npx wrangler deploy "$@"
