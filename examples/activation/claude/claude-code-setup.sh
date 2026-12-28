#!/usr/bin/env bash
set -euo pipefail
# Works on macOS/Linux (on Windows PowerShell, replace npx with npx.cmd)
TOKEN="$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")"
claude mcp add aivolution-verify \
  --env AIV_MCP_TOKEN="$TOKEN" \
  --env AIV_PROJECT_ROOT="$PWD" \
  --transport stdio \
  -- npx --yes @aivolution-verify/mcp@1.7.3
echo "Added aivolution-verify to Claude Code. Run /mcp to verify 11 read-only tools."
