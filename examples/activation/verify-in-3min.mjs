#!/usr/bin/env node
/**
 * AIVOLUTION Verify MCP — Sub-3-Minute First Verification Runner (Zero Dependencies)
 * Proves the local read-only MCP server works end-to-end on your machine in seconds:
 *   1. Generates an ephemeral 48-hex-char CSPRNG AIV_MCP_TOKEN (never saved/transmitted).
 *   2. Performs real JSON-RPC stdio initialize -> tools/list (asserts 11 read-only tools).
 *   3. Calls aiv_verify_test_report on sample JUnit XML containing 1 intentional failing assertion.
 *   4. Calls aiv_verify_game_telemetry on a fake 0 FPS headless run (proving GameVerify flags it).
 *
 * Usage:
 *   node examples/activation/verify-in-3min.mjs
 *   node examples/activation/verify-in-3min.mjs --npx   (runs published @aivolution-verify/mcp@1.7.3)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tStart = Date.now();
const useNpx = process.argv.includes('--npx');
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');
const localServer = path.join(repoRoot, 'packages', 'verify-mcp', 'dist', 'server.js');
const token = crypto.randomBytes(24).toString('hex');

const isWin = process.platform === 'win32';
const cmd = useNpx || !fs.existsSync(localServer) ? (isWin ? 'npx.cmd' : 'npx') : process.execPath;
const args =
  useNpx || !fs.existsSync(localServer)
    ? ['--yes', '@aivolution-verify/mcp@1.7.3']
    : [localServer];

console.log('=== AIVOLUTION VERIFY — 3-MINUTE FIRST VERIFICATION ===');
console.log(`OS: ${process.platform} | Mode: ${cmd === process.execPath ? 'local dist' : 'npx @aivolution-verify/mcp@1.7.3'}`);
console.log(`Ephemeral token: ${token.length} hex chars (in-memory only, zero telemetry)`);

const child = spawn(cmd, args, {
  env: { ...process.env, AIV_MCP_TOKEN: token, AIV_PROJECT_ROOT: repoRoot },
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: isWin && cmd.endsWith('.cmd')
});

let stderrBuf = '';
child.stderr.on('data', (d) => { stderrBuf += d.toString(); });

const pending = new Map();
const rl = readline.createInterface({ input: child.stdout });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed.startsWith('{')) return;
  try {
    const msg = JSON.parse(trimmed);
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  } catch {
    // ignore non-JSON stdout banners
  }
});

let nextId = 1;
function rpc(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timeout waiting for ${method}. stderr=${stderrBuf.slice(0, 300)}`));
    }, 30_000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

try {
  const initRes = await rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'aivolution-3min-quickstart', version: '1.0.0' },
    _meta: { authToken: token }
  });
  if (initRes.error) throw new Error(`initialize failed: ${JSON.stringify(initRes.error)}`);
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');

  const listRes = await rpc('tools/list');
  const tools = listRes.result?.tools ?? [];
  const allReadOnly = tools.every((t) => t.annotations?.readOnlyHint === true && t.annotations?.openWorldHint === false);
  console.log(`[1/3] tools/list -> ${tools.length} tools (all readOnly & offline: ${allReadOnly})`);
  if (tools.length !== 11 || !allReadOnly) throw new Error('Unexpected tool count or safety annotations');

  const sampleJunit = `<testsuite name="activation-smoke" tests="3" failures="1">
  <testcase classname="Math" name="adds_numbers"/>
  <testcase classname="Auth" name="rejects_bad_token"/>
  <testcase classname="ReleaseGate" name="blocks_hidden_failure">
    <failure message="Simulated failure so you see deterministic detection work"/>
  </testcase>
</testsuite>`;

  const testRes = await rpc('tools/call', {
    name: 'aiv_verify_test_report',
    arguments: { format: 'junit', rawContent: sampleJunit }
  });
  if (testRes.error) throw new Error(`aiv_verify_test_report failed: ${JSON.stringify(testRes.error)}`);
  const testText = testRes.result?.content?.[0]?.text ?? JSON.stringify(testRes.result);
  const testJson = JSON.parse(testText);
  console.log(`[2/3] aiv_verify_test_report -> status=${testJson.status} total=${testJson.total} passed=${testJson.passed} failed=${testJson.failed} (${testJson.summary})`);

  const gameRes = await rpc('tools/call', {
    name: 'aiv_verify_game_telemetry',
    arguments: {
      input: {
        context: {
          gameName: 'headless-smoke-fixture',
          gameVersion: '0.1.0',
          engine: 'Unity 2022.3',
          engineFamily: 'unity',
          platform: 'windows-x64',
          hardwareProfile: { cpu: 'CI-Runner', gpu: 'NullGfxDevice', ramGb: 16, os: 'windows' },
          resolution: '1920x1080',
          graphicsPreset: 'high',
          sceneOrBenchmark: 'main-menu-smoke',
          durationSeconds: 30
        },
        performance: {
          fpsAvg: 0,
          fpsOnePercentLow: 0,
          fpsZeroPointOnePercentLow: 0,
          frameTimeMsAvg: 0,
          memoryMbPeak: 256,
          runtimeErrorsCount: 0,
          crashCount: 0,
          telemetrySource: 'FIXTURE_SIMULATED'
        },
        build: { exitCode: 0, artifactsCount: 1 }
      }
    }
  });
  if (gameRes.error) throw new Error(`aiv_verify_game_telemetry failed: ${JSON.stringify(gameRes.error)}`);
  const gameText = gameRes.result?.content?.[0]?.text ?? JSON.stringify(gameRes.result);
  const gameJson = JSON.parse(gameText);
  console.log(`[3/3] aiv_verify_game_telemetry (0 FPS NullGfx fixture) -> status=${gameJson.status} overallScore=${gameJson.overallScore ?? gameJson.score ?? 'blocked'} gpu=${gameJson.context?.hardwareProfile?.gpu ?? 'n/a'} summary=${String(gameJson.summary ?? (gameJson.limitations || [])[0] ?? 'flagged').slice(0, 140)}`);

  const elapsedMs = Date.now() - tStart;
  console.log(`\n=== FIRST VERIFICATION COMPLETE in ${elapsedMs}ms (< 3 minutes!) ===`);
  console.log('Next: copy your client config from examples/activation/{claude,gemini,codex,cursor,vscode,unity,godot}/');
  console.log('Feedback (20 sec): https://github.com/MatiasGamesDEV/aivolution-verify/issues/new?template=first_install_feedback.yml');
} finally {
  rl.close();
  child.stdin.end();
  child.kill();
}
