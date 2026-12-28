# Unity Quickstart (AIVOLUTION GameVerify — MIT)

1. Drop `packages/gameverify-unity/Runtime/AivolutionGameVerifyRecorder.cs` into your Unity `Assets/Scripts/` folder (Unity 2022.3+ / Unity 6).
2. Attach `AivolutionGameVerifyRecorder` to a bootstrap GameObject and play a real GPU build (do **not** use `-nographics`, which emits 0 FPS and is rejected by GameVerify's `NullGfxDevice` guard).
3. Exported JSON (`aivolution-gameverify-telemetry.json`) + Unity NUnit XML (`sample-nunit-results.xml`) can be verified offline with:
   - `aiv_verify_test_report` (`format: "unity"`, `filePath: "examples/activation/unity/sample-nunit-results.xml"`)
   - `aiv_verify_game_telemetry` (passing the exported JSON telemetry object)
4. Full docs: `https://aivolution.pages.dev/unity?ref=examples_unity`
