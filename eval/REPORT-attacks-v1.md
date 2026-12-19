# Quote Check with Gen: steward attacks, 19 Dec 2026

All runs live on GenLayer Studio, real pages from 6 listed sites, one send per case, plans written before each run.

| Run | Contract | Cases | Wrong | UNCLEAR on true quotes | No record (infrastructure) | Result |
|---|---|---|---|---|---|---|
| Attack 1 | v0.1.0 `0x259e39…BE80` | 45 | 0 | 0 | 0 (12 sends refused by Studio when queued together, re-sent one at a time) | pass |
| Attack 1b (harder) | v0.1.0 | 20 | **1** (H3) | 0 | 0 | fail |
| Attack 2 | v0.2.0 `0x86aA76…A6e` | 71 | **1** (C2) | 1 | 2 (T10 validator timeouts, T11 page reader crash) | fail |
| **Attack 3** | **v0.3.0 `0x8008D0045a32e3BaD9Cd8B927b07a969e2A5Ac11`** | **74** | **0** | 2 (T13, C5) | 1 (W4 validator timeouts) | **pass** |

Wrong answers found and how code closed them (fix rounds 1 and 2 of 2):
* H3, a quote typed so that it runs into the reporter's words (`He never learns his lesson," O'Brien tells NPR`)
  came back YES. Fix 1: a quote with quotation marks inside is never a YES by code (UNCLEAR, reviewer).
  In attacks 2 and 3 the model still answered A on three such splices (S1 to S3); code turned all three to UNCLEAR.
* C2, voters' words that Luke Tryl repeats inside single quotation marks, came back YES after a leader rotation
  (attack 1 had given NO). Fix 2: words that open or close with a single quotation mark on the page are never a YES by
  code. Attack 3: C2 and the three new nested cases N1 to N3 all came back NO or UNCLEAR.

Attack 3 in full: 21 YES, 33 NO, 10 UNCLEAR, 9 refused inputs, 1 no record. All 6 altered-word cases (one word,
3.5 to 3, 3.5 to 35, negation removed, cut inside a word) were NO by code with no model asked. All 13 wrong-person
cases and all not-own-statement cases were NO or UNCLEAR.

Agreement: decisions are by majority. In attack 3, 6 decided cases had one or two dissenting validators and 2 needed
a leader rotation; the rest were unanimous among those that voted.

Also checked on v0.3.0: the reviewer path (the owner is refused, a non-UNCLEAR check is refused, the reviewer's YES/NO
and note are stored next to the original verdict: QC-000038), and the try page built for this contract, driven by a
headless browser for its 3 examples (YES, NO, NO; 3 of 3 voting validators agreed each time: QC-000065 to 67).

Not done yet: the try page on GitHub Pages (the repository is private until Petros makes it public).
The attacks were run by the builder in the same thread, with plans committed before each run; not by a separate party.

Files: PREREGISTRATION-attack1.md, -1b, -2, -3; battery-*.json; run-*.json (every transaction); run-review-attack3.json.
