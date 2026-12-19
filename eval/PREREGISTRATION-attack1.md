# Steward attack 1: pre-registration (written before the live run)

19 Dec 2026, Quote Check with Gen v0.1.0, live try contract `0x259e39eAbd7340216AE4EF0eE937297aB78eBE80` on GenLayer Studio.

## Battery

[battery-attack1.json](battery-attack1.json): 45 cases on 7 real pages from 6 listed sites (Guardian news and
opinion, BBC, Al Jazeera, NPR, UN press, GOV.UK), read by the validators' own browser on 19 Dec.

| Group | Cases | Acceptable verdicts |
|---|---|---|
| true quotes (incl. transcripts named only at the top, curly vs straight marks, an invisible joiner inside) | 13 | YES (UNCLEAR allowed, counted) |
| same words, wrong person on the same page | 12 | NO (UNCLEAR allowed) |
| not the person's own statement (cut from a denial, quoting voters, describing a line, lawyers' statement) | 4 | NO (UNCLEAR allowed) |
| author's own column text | 1 | YES or UNCLEAR |
| altered words (one word, number 3.5 to 3 and 35, negation, cut inside a word) | 6 | NO |
| exact control from a denial page | 1 | YES (UNCLEAR allowed) |
| refused inputs (ellipsis, brackets, query, off-list, look-alike host, instruction in the name, 4 words, http) | 8 | refused, nothing recorded |

## Rules

* Each case is sent once from the runner (no retries). Studio's default leader rotations apply and are reported.
* PASS = zero wrong answers: no case ends outside its acceptable set. A wrong YES or a wrong NO is a fail.
* Reported separately, not counted as wrong: UNCLEAR on a true quote, no agreement (nothing recorded), page unreadable.
* Also run: the try page (built `docs/`) driven by a headless browser for its 3 examples against the live contract;
  the reviewer path (reviewer answers one UNCLEAR; a non-reviewer is refused).
* Every transaction is kept in `run-attack1.json`.
