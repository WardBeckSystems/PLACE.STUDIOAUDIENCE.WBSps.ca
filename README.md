# PLACE.STUDIOAUDIENCE.WBSps.ca

The **STUDIO AUDIENCE** of the Ward-Beck XTM (the footer's MIX drop-up): like the STAGE, a place to mix in, here a
television studio: the set up front on its stage under the APPLAUSE sign, the audience on three tiers of risers rising
back toward the cameras.

| | |
|---|---|
| Where a position stands | Across is left … right. On the set it is on the front speakers; the higher up the risers the audience sits, the more it turns toward the surrounds (the top tier three quarters there, in 4.0 and 5.1) and the more of the **room** is heard with it. |
| How tall it stands | How loud: flat = OFF … +10 dB. The lit core up the column is its meter. |
| What stands there | Its WHAT on the POSITION: the hosts' mics and the audience's seats to start; a podium, a drum set, a guitar … |

The bucket is ten modules: the STUDIO AUDIENCE eight wide (M456), the POSITION picked (M456B) and the MASTER (M477).
`web/index.ts` is the place; the bucket, faces, camera, props and hand are the XTM's venue kit (`src/modules/venue`).
The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`, `/api/audience`) to `wbs-audience-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`STUDIO_AUDIENCE`: its shape, home positions, speakers and floor) and its view (`StudioAudienceView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
