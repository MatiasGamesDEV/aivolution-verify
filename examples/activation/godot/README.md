# Godot 4 Quickstart (AIVOLUTION GameVerify — MIT)

1. Copy `packages/gameverify-godot/addons/aivolution_gameverify/gameverify_recorder.gd` into your Godot 4 project `addons/aivolution_gameverify/`.
2. Add it as an Autoload node (or attach to your main scene) and run a real rendering session; it writes `user://aivolution-gameverify-telemetry.json` matching the `GameVerifyInput` schema.
3. Verify your GUT JUnit XML (`sample-gut-junit.xml`) and telemetry locally via MCP:
   - `aiv_verify_test_report` (`format: "junit"`, `filePath: "examples/activation/godot/sample-gut-junit.xml"`)
   - `aiv_verify_game_telemetry` (passing the exported JSON telemetry object)
4. Full docs: `https://aivolution.pages.dev/godot?ref=examples_godot`
