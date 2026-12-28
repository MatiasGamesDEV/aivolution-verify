#!/usr/bin/env node
/**
 * AIVOLUTION Verify MCP — Zero-Dependency First-Install Quickstart Helper
 * Generates a fresh 48-hex-char CSPRNG local session token (crypto.randomBytes(24))
 * and prints ready-to-paste client configs for Windows (npx.cmd), macOS, and Linux.
 *
 * PRIVACY & SECURITY:
 *   - Runs 100% locally. Zero network calls, zero telemetry, zero files modified.
 *   - Never logs or sends your generated token anywhere — only prints to stdout.
 *
 * Usage:
 *   node scripts/mcp-quickstart.mjs --client claude-desktop --os win32
 *   node scripts/mcp-quickstart.mjs --client vscode --project /path/to/repo
 *   node scripts/mcp-quickstart.mjs --all
 *   --client: claude-desktop | claude-code | cursor | vscode | codex | gemini-cli
 *   --os:     win32 | darwin | linux (defaults to process.platform)
 */
import crypto from 'node:crypto';
import path from 'node:path';

const args = process.argv.slice(2);
function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  return args[idx + 1];
}

const showAll = args.includes('--all');
const printHelp = args.includes('--help') || args.includes('-h');
const client = getFlag('--client', 'claude-desktop');
const targetOs = getFlag('--os', process.platform);
const projectRootRaw = getFlag('--project', process.cwd());
const projectRoot = targetOs === 'win32' ? projectRootRaw.replace(/\//g, '\\') : projectRootRaw;
const mcpVersion = '1.7.3';
const pkgSpec = `@aivolution-verify/mcp@${mcpVersion}`;
const npxCommand = targetOs === 'win32' ? 'npx.cmd' : 'npx';
const usePlaceholder = args.includes('--placeholder-token');
const token = usePlaceholder ? 'replace-with-32-char-local-secret' : crypto.randomBytes(24).toString('hex');

const VALID_CLIENTS = ['claude-desktop', 'claude-code', 'cursor', 'vscode', 'codex', 'gemini-cli'];

if (printHelp) {
  console.log(`AIVOLUTION Verify MCP Quickstart Helper (v${mcpVersion}, zero telemetry)

Usage:
  node scripts/mcp-quickstart.mjs [--client <name>] [--os win32|darwin|linux] [--project <path>] [--all] [--placeholder-token]

Clients: ${VALID_CLIENTS.join(', ')}`);
  process.exit(0);
}

if (!showAll && !VALID_CLIENTS.includes(client)) {
  console.error(`Unknown --client "${client}". Valid values: ${VALID_CLIENTS.join(', ')}`);
  process.exit(1);
}

function buildConfigPath(c) {
  if (c === 'claude-desktop') {
    if (targetOs === 'win32') return '%APPDATA%\\Claude\\claude_desktop_config.json';
    if (targetOs === 'darwin') return '~/Library/Application Support/Claude/claude_desktop_config.json';
    return '~/.config/Claude/claude_desktop_config.json';
  }
  if (c === 'cursor') return `${path.join(projectRootRaw, '.cursor', 'mcp.json')} (or ~/.cursor/mcp.json)`;
  if (c === 'vscode') return `${path.join(projectRootRaw, '.vscode', 'mcp.json')}`;
  if (c === 'gemini-cli') return '~/.gemini/settings.json';
  if (c === 'codex') return '~/.codex/config.toml';
  return 'Terminal CLI';
}

function renderClient(c) {
  const header = `\n=== ${c.toUpperCase()} (${targetOs}) — ${buildConfigPath(c)} ===`;
  if (c === 'claude-code') {
    return `${header}\nclaude mcp add aivolution-verify --env AIV_MCP_TOKEN=${token} --env AIV_PROJECT_ROOT="${projectRoot}" --transport stdio -- ${npxCommand} --yes ${pkgSpec}`;
  }
  if (c === 'codex') {
    return `${header}\ncodex mcp add aivolution-verify --env AIV_MCP_TOKEN=${token} --env AIV_PROJECT_ROOT="${projectRoot}" -- ${npxCommand} --yes ${pkgSpec}`;
  }
  if (c === 'vscode') {
    return `${header}\n${JSON.stringify(
      {
        servers: {
          'aivolution-verify': {
            type: 'stdio',
            command: npxCommand,
            args: ['--yes', pkgSpec],
            env: {
              AIV_MCP_TOKEN: token,
              AIV_PROJECT_ROOT: projectRoot
            }
          }
        }
      },
      null,
      2
    )}`;
  }
  return `${header}\n${JSON.stringify(
    {
      mcpServers: {
        'aivolution-verify': {
          command: npxCommand,
          args: ['--yes', pkgSpec],
          env: {
            AIV_MCP_TOKEN: token,
            AIV_PROJECT_ROOT: projectRoot
          }
        }
      }
    },
    null,
    2
  )}`;
}

console.log(`AIVOLUTION Verify MCP v${mcpVersion} — Local Setup Helper`);
console.log(`OS: ${targetOs} | Command: ${npxCommand} | Project Root: ${projectRoot}`);
console.log(`Generated local AIV_MCP_TOKEN: ${usePlaceholder ? '(placeholder — replace locally!)' : `${token.length} hex chars (CSPRNG, never transmitted)`}`);

const targets = showAll ? VALID_CLIENTS : [client];
for (const c of targets) {
  console.log(renderClient(c));
}

console.log(`\nNext step: restart your MCP client and ask it to run "aiv_verify_test_report" on a small JUnit/TAP snippet.`);
console.log(`Troubleshooting: docs/FIRST_INSTALL_TROUBLESHOOTING.md | Live Onboarding: https://aivolution.pages.dev/onboarding?ref=quickstart`);
