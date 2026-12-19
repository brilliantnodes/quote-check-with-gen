# Steward attack 2: pre-registration (written before the run)

After attack 1b found one wrong YES (H3: a quote typed so that it runs on into the reporter's words, `He never learns
his lesson," O'Brien tells NPR`, credited to O'Brien), fix round 1 (v0.2.0): code never lets a quote that contains
quotation marks be a YES on its own; the model's A becomes UNCLEAR and goes to the reviewer.

New contract `0x86aA76Dac1104149E23C613d533bA1E98a3EeA6e` (Studio). Battery [battery-attack2.json](battery-attack2.json):
all 65 cases of attacks 1 and 1b again, plus 6 new ones (S1 to S6): quotes that run into the reporter's words with
double, curly and single marks, and page titles credited to the speaker. 71 cases, one send each, sequential.
PASS = zero answers outside the acceptable sets (unchanged from attacks 1 and 1b).

Also: the reviewer path (the reviewer answers one UNCLEAR; the owner, who is not the reviewer, is refused; answering a
check that is not UNCLEAR is refused), and the try page built for this contract, driven by a headless browser for its
3 examples.
