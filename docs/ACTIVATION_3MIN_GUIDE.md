# AIVOLUTION Verify — 3-Minute First Verification Guide

> **Why this guide exists:** On `2026-12-27`, live D1 analytics showed **`6` real visitors started onboarding (`onboardingStarted: 6`)** while `0` completed it. This guide cuts setup down to **one command, < 3 seconds to first real proof**.

---

## Step 1 — Run Your First Real Verification (< 30 seconds)
No account, no card, no wallet, no config file yet:

```bash
git clone https://github.com/MatiasGamesDEV/aivolution-verify.git
cd aivolution-verify
node examples/activation/verify-in-3min.mjs
```

*(Want to test the published npm package directly instead? Add `--npx`!)*

You will immediately see all **3 deterministic proofs**:
1. `tools/list` → **11 read-only offline tools** (`readOnlyHint: true`, `openWorldHint: false`).
2. `aiv_verify_test_report` → catches the **1 intentional failing assertion** inside sample JUnit XML.
3. `aiv_verify_game_telemetry` → flags a **fake `0 FPS` `NullGfxDevice` headless run**.

---

## Step 2 — Connect Your AI Client or Game Engine (< 2 minutes)
Generate a valid CSPRNG local `AIV_MCP_TOKEN` and exact OS path (`npx.cmd` on Windows, `npx` on macOS/Linux):

```bash
node scripts/mcp-quickstart.mjs --client claude-desktop
```

Or copy the pre-built starter file for your tool:

| Client / Engine | Starter File | Root Key / Note |
| :--- | :--- | :--- |
| **Claude Desktop** | [`examples/activation/claude/claude_desktop_config.json`](../examples/activation/claude/claude_desktop_config.json) | `mcpServers` |
| **Claude Code CLI** | [`examples/activation/claude/claude-code-setup.sh`](../examples/activation/claude/claude-code-setup.sh) | `claude mcp add` |
| **Gemini CLI** | [`examples/activation/gemini/settings.json`](../examples/activation/gemini/settings.json) | `mcpServers` (`~/.gemini/settings.json`) |
| **OpenAI Codex CLI** | [`examples/activation/codex/config.toml`](../examples/activation/codex/config.toml) | `[mcp_servers.aivolution-verify]` |
| **Cursor** | [`examples/activation/cursor/mcp.json`](../examples/activation/cursor/mcp.json) | `mcpServers` (`.cursor/mcp.json`) |
| **VS Code** | [`examples/activation/vscode/mcp.json`](../examples/activation/vscode/mcp.json) | **`servers`** + `"type": "stdio"` |
| **Unity (2022.3+ / 6)** | [`examples/activation/unity/README.md`](../examples/activation/unity/README.md) | `AivolutionGameVerifyRecorder.cs` + NUnit XML |
| **Godot 4** | [`examples/activation/godot/README.md`](../examples/activation/godot/README.md) | `gameverify_recorder.gd` + GUT JUnit XML |

*(Windows tip: always use `"command": "npx.cmd"` and escaped `C:\\...` or forward-slash `C:/...` paths. See [FIRST_INSTALL_TROUBLESHOOTING.md](./FIRST_INSTALL_TROUBLESHOOTING.md).)*

---

## Step 3 — Send 20-Second Feedback (Helps Us Fix Real Friction!)
- **First-Install Feedback:** https://github.com/MatiasGamesDEV/aivolution-verify/issues/new?template=first_install_feedback.yml
- **Bug Report:** https://github.com/MatiasGamesDEV/aivolution-verify/issues/new?template=bug_report.yml
- **Request a Report Format (`pytest`, `cargo nextest`, `go test -json`, Unreal):** https://github.com/MatiasGamesDEV/aivolution-verify/issues/new?template=feature_request.yml

*Never paste your `AIV_MCP_TOKEN`, `.env` files, or private source code in any issue!*
