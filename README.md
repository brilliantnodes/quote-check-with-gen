# Quote Check with Gen

**Did they really say that?** Paste a quote, the person it is credited to, and a link to a news or official page.
Quote Check tells you whether **that page shows that person saying those exact words**. Several GenLayer validators
check it on their own and must agree, and the answer is kept on a public record.

Try it: https://brilliantnodes.github.io/quote-check-with-gen/ · Contract on GenLayer Studio:
`0x86aA76Dac1104149E23C613d533bA1E98a3EeA6e` · Brilliant Nodes, December 2026. Test GEN only.

## What it answers, and what it does not

It answers one narrow question: does this page show this person saying these exact words as their own?
It does **not** say whether a statement is true, and it does not check whether a page is honest.

## How it decides

1. **Code checks the inputs.** The quote is one continuous run of 5 to 60 words (no `...`, no `[added words]`). The
   person is a plain name. The link is https, has no `?` part, and its site is on the source list.
2. **Code reads the page and looks for the words, letter for letter.** Punctuation counts; only the first letter's
   case is free; curly and straight quote marks, dash kinds, spaces and invisible characters are made uniform first.
   The match must start and end at a word edge, so `3%` never matches `13%`. Not there: **NO**, and no model is asked.
3. **Only if the words are there**, each validator's model reads the passages around them and picks one letter:
   | Answer | Meaning | Verdict |
   |---|---|---|
   | A | the page shows the person saying these words as their own | YES |
   | B | someone else said them | NO |
   | C | the person quotes someone, denies them, a cut changes their meaning, or the page disputes the quote | NO |
   | D | anything else, or not clear | UNCLEAR, sent to the named reviewer |
   The model never compares words or numbers: code already did.
4. **Validators must agree.** Each one reads the page itself and answers on its own. It agrees only if its verdict
   equals the leader's exactly, and only if the passage the leader saved holds the quote and is in its own copy of the
   page. There is no judge prompt and no leader text in any prompt.
5. **UNCLEAR goes to a person.** The named reviewer answers YES or NO with a short note; both stay on record.

## Why only some sites

Our own study [Ventriloquist](https://github.com/brilliantnodes/ventriloquist) showed that a web page can show people
one thing and validators another (cloaking, hidden text). An open link field would let anyone build such a page. So
Quote Check accepts only major news and official-record sites that nobody can plant a page on, kept by the owner:
`www.bbc.com`, `www.bbc.co.uk`, `www.theguardian.com`, `www.npr.org`, `www.whitehouse.gov`, `www.gov.uk`,
`press.un.org`, `www.aljazeera.com`, `www.france24.com`, `www.dw.com`, `www.cbsnews.com`, `www.pbs.org`.
We tested 20 sites on Studio on 19 Dec 2026 ([probe/out1.json](probe/out1.json)); AP, Reuters, The New York Times, CNN,
Hansard, the European Parliament, C-SPAN and the State Department block or fail for the validators' browser.

## Files

* [contracts/quote_check.py](contracts/quote_check.py): the contract. Its pure-Python core is tested offline.
* [tests/](tests/): offline tests (`pytest`).
* [web/](web/): the try page source; built into [docs/](docs/) for GitHub Pages.
* [tools/](tools/): deploy and live-run scripts (genlayer-py 0.19.2).
* [DESIGN.md](DESIGN.md): the design gate note, written before any code.
* [eval/](eval/): pre-registered attack plans and every live result.

## Limits

* A site on the list can still carry text that is not the site's own (reader comments, embedded posts). The model is
  told to answer D when it is not clear who said the words, and the reviewer decides.
* Pages change. The record keeps the passage the leader read and a hash of the page text, so anyone can compare.
* The validators must agree on a verdict. When a page differs between readings, no verdict is recorded.
* GenLayer Studio is a test network. Nothing here is legal advice.

Built by Brilliant Nodes on GenLayer.
