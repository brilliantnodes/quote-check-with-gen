# Quote Check with Gen: design gate note v1

19 Dec 2026, written before any code (standing rule 1). Builder Projects, GenLayer Studio contract plus try page.

## What it answers, in plain words

"Does this news or official page show this person saying these exact words?"
It does NOT answer "is the statement true" or "is the page honest". The try page says so in one line.

## Gate check (rule 1)

| Gate item | How Quote Check meets it |
|---|---|
| Numbers, units, dates, limits are typed or checked by code | The model never compares words or numbers. Code alone checks that the quote is on the page, letter for letter, so "3%" vs "13%" or "1.5" vs "15" is decided by code. |
| Model gives only a fixed choice | One fixed question, four fixed answers (below). Anything else counts as UNCLEAR. |
| UNCLEAR goes to a person | UNCLEAR checks wait for a named reviewer (set at deploy), who answers YES or NO with a short note. Both answers stay on record. |

Verdict: PASSES the gate, with the source limit below.

## Inputs (all typed fields)

* Quote: one continuous run of 5 to 60 words. Refused by code: "..." or "…", square brackets, line breaks.
* Person: 2 to 80 characters.
* Source URL: https only, no query string (blocks open redirects), host must be EXACTLY on the source list.

## Steps

1. Code: fetch the page text. Unreadable page = UNREADABLE (no model call).
2. Code: normalise both texts (Unicode form, curly to straight quotes, dash kinds, spaces, invisible characters) and look for the quote. Case must match except the first letter. Punctuation must match. The match must start and end on a word edge. Not found = NO, "these exact words are not on that page" (no model call).
3. Model, only if found: given the passages around every place the words appear, pick one:
   A. the page shows PERSON saying these words themselves -> YES
   B. the page shows someone else saying them -> NO
   C. PERSON is quoting someone else, denying it, or speaking hypothetically, or the page says the quote is disputed -> NO
   D. the words are there but it is not clear who said them -> UNCLEAR
4. Consensus: every validator repeats steps 1 to 3 itself. It agrees only if its own verdict (YES / NO / UNCLEAR) equals the leader's. Strict comparison, no judge prompt, no leader text in any prompt (Ventriloquist finding: dishonest leaders talk judges round).
5. Stored: verdict, answer letter, the leader's passage, a hash of the page text it read, the time. Anyone can compare the passage with what they see.

## Known risk and how it is closed

Our own Ventriloquist study showed a page can show people one thing and validators another (cloaking, hidden text, 10 of 22 hiding methods). An open URL field would let anyone build a page that fools every validator the same way. So sources are limited to a short list of major news and official-record sites, kept by the owner; no user-written sites (no social media, blogs, wikis). This narrows the product but makes a planted page impossible. Real pages still have traps (reader comments, "related" headlines, people quoting others, denials): those are the attack battery.

## Before building (probe, not product code)

Check on Studio which candidate sites the validators can actually read (paywalls, bot walls). The list is whatever passes. If fewer than 5 sites read cleanly, stop and tell Petros.

## Steward attack plan (rule 2), written in full before the live run

True quotes, one-letter and one-number changes, word-edge traps, same words said by someone else on the page, person quoting another, denials, reader comments, headline vs body, two people with one surname, refused inputs (ellipsis, query string, off-list host, look-alike host). Pass = zero wrong YES and zero wrong NO; UNCLEAR is allowed but counted and reported.
