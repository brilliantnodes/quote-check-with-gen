# Steward attack 3: pre-registration (written before the run). Last allowed fix round.

Attack 2 on v0.2.0 (71 cases): 1 wrong answer. C2, `I didn't vote for any of the other lot` credited to Luke Tryl,
came back YES after one leader rotation (attack 1 gave NO for the same case). On the page those are voters' words that
Tryl repeats inside single quotation marks. Also: T10 ended with every validator timing out and T11 with Studio's page
reader failing (no record either time; infrastructure, not a verdict).

Fix round 2 (v0.3.0): code never lets a YES stand when, on the page, the words open or close with a single quotation
mark (a quote inside a quote); A becomes UNCLEAR and goes to the reviewer. This is the second and last fix round: if
attack 3 has any wrong answer, Quote Check is parked or redesigned, not patched again.

Contract `0x8008D0045a32e3BaD9Cd8B927b07a969e2A5Ac11`. Battery [battery-attack3.json](battery-attack3.json): the 71 cases of
attack 2 plus N1 to N3 (more voters' words inside Tryl's quote). One send each, sequential, same acceptable sets.
PASS = zero wrong answers. Then the reviewer path and the try page, as in attack 2.
