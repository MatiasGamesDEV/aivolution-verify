# AIVOLUTION Verify MCP — First-Install Troubleshooting Guide (`v1.7.3`)

> **Goal:** Get every developer from `0` → first real read-only MCP tool call in **< 3 minutes** on Windows, macOS, or Linux — zero card, zero wallet, zero telemetry.  
> **Quick Config Generator (local, zero egress):** `node scripts/mcp-quickstart.mjs --client claude-desktop` (or `--all`).

---

## 1. Error: `Missing or short AIV_MCP_TOKEN` / Auth Rejected (Also Explains M8ven's Live-Run Status!)
- **Why it happens:** By security design, `@aivolution-verify/mcp@1.7.3` **fails closed** unless `AIV_MCP_TOKEN` is set to **at least 16 characters** (verified in-memory via constant-time SHA-256). Automated directory runners like M8ven launch servers with empty env vars, so their live probe fails closed intentionally.
- **Fix (generate locally — never commit to Git!):**
  - **Node.js (all OS):** `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`
  - **macOS / Linux:** `openssl rand -hex 24`
  - **Windows PowerShell:** `-join ((1..48) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) })`
- **Important:** Do **not** pass `authToken` inside LLM tool arguments — supply `AIV_MCP_TOKEN` strictly via `env` (or transport `_meta.authToken`).

## 2. Windows: `spawn npx ENOENT` or JSON Path Escape Failures
- **Why it happens:** GUI MCP clients on Windows (Claude Desktop, Cursor) cannot always execute the `npx` shell shim directly without `.cmd`, and single backslashes (`C:\proj`) break JSON parsing.
- **Fix:**
  - Use **`"command": "npx.cmd"`** instead of `"npx"` on Windows.
  - Use double backslashes (`C:\\projects\\my-app`) or forward slashes (`C:/projects/my-app`) in `AIV_PROJECT_ROOT`.
  - Run `node scripts/mcp-quickstart.mjs --os win32 --client claude-desktop` to generate valid escaped JSON automatically.

## 3. Error: `SECURITY_BLOCK` / File Outside `AIV_PROJECT_ROOT`
- **Why it happens:** Read-only file inspection is strictly confined to `AIV_PROJECT_ROOT` (defaults to the launch working directory if omitted). Symlinks escaping the root, path traversal (`..`), NTFS Alternate Data Streams (`:`), and secret files (`.env*`, `*.pem`, `*.key`, `id_rsa`) are always blocked.
- **Fix:** Set `AIV_PROJECT_ROOT` explicitly to the absolute path of the repository containing your test reports / proof bundles. Do **not** point it at `C:\` or `/`.

## 4. Error: `-32029` Rate Limit Exceeded
- **Why it happens:** Built-in sliding-window session protection prevents runaway agent loops from flooding local CPU/IO.
- **Fix:** Pause 60 seconds or batch assertions (e.g., pass one full JUnit XML report to `aiv_verify_test_report` instead of calling it once per testcase).

## 5. Error: Payload / Frame Rejected (`> 512 KB`)
- **Why it happens:** Stdio input frames are capped at **512 KB** to prevent memory exhaustion.
- **Fix:** Pass a relative file path inside `AIV_PROJECT_ROOT` (instead of inlining massive XML/JSON logs) or filter your test runner output to the summary/failing suite file.

## 6. First-Run Smoke Test (Verify Server Works Before Configuring Client)
```bash
# macOS / Linux
AIV_MCP_TOKEN="$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")" \
  npx --yes @aivolution-verify/mcp@1.7.3
```
```powershell
# Windows PowerShell
$env:AIV_MCP_TOKEN = node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
npx.cmd --yes @aivolution-verify/mcp@1.7.3
```
*(Press `Ctrl+C` after confirming it waits cleanly on stdio without throwing missing-token errors. Then run `node scripts/demo-commercial-ignition.mjs` in the repo to inspect all 11 read-only tools + Hosted Pro simulation locally.)*

## 7. Quick Client Config Key Cheat Sheet
| Client | Root JSON Key | Requires `"type": "stdio"`? | Config File |
| :--- | :---: | :---: | :--- |
| Claude Desktop | `mcpServers` | No | `%APPDATA%\Claude\claude_desktop_config.json` / `~/Library/Application Support/Claude/...` |
| Cursor | `mcpServers` | No | `.cursor/mcp.json` |
| VS Code | **`servers`** | **Yes** | `.vscode/mcp.json` |
| Gemini CLI | `mcpServers` | No | `~/.gemini/settings.json` |
| Claude Code / Codex | CLI command | — | `claude mcp add` / `codex mcp add` |

Still stuck? Open an issue at `https://github.com/MatiasGamesDEV/aivolution-verify/issues` (never paste your `AIV_MCP_TOKEN` or private source code!).
