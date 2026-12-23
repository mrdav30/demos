# Game dev experiments

[Open the gallery](https://mrdav30.github.io/demos/)

- [Who backs up?](https://mrdav30.github.io/demos/bridge/) Change the herd sizes, arrival gap and right of way on a one-lane bridge. Compare [a five-tick delay](https://mrdav30.github.io/demos/bridge/?delay=5) with four ticks. The [movement rules](docs/bridge/traffic.js) run locally in JavaScript.
- [I added a flowerpot.](https://mrdav30.github.io/demos/flowerpot/) Change a single random draw and see what happens to a skyline. [Try seed 3371](https://mrdav30.github.io/demos/flowerpot/?seed=3371&mode=shared) to see two adjacent draws produce the same result.
- [A triangle fooled me.](https://mrdav30.github.io/demos/triangle/) Trace the same boundary once or twice and compare the turns and climbs. This is a JavaScript illustration of a [FixedMathSharp regression](https://github.com/mrdav30/FixedMathSharp/blob/v9.2.0/tests/FixedMathSharp.Tests/Geometry/Primitives/FixedConvex2dRelations.Tests.cs).

The address bar keeps the selected experiment settings. Copy that URL to share a particular case.

## Local preview

Serve `docs/` with a static HTTP server. For example, run `python -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [the local gallery](http://127.0.0.1:8000/). The flowerpot page fetches its JSON over HTTP.

## Flowerpot data

From `flowerpot/` run `dotnet run --file Street.cs -- --verify` with .NET SDK 10. The reference generator checks the recorded results and verifies draw order and isolation for 4,096 seeds with four decoration counts. The street illustrations in `docs/art/` correspond to these saved results. Each number is a floor count or a pot color index. The separate generator uses the street seed XOR 255 for the decoration stream. This example makes no cross-runtime guarantee about System.Random sequences.

## Adding an experiment

GitHub Pages serves `docs/` on `main`. Each experiment lives at a stable `docs/<slug>/index.html` with relative asset links, a canonical URL and a 1200 × 630 social preview. Add a link to the gallery, check the controls on a narrow screen and keep the existing paths working. Everything committed to this repository is public.
