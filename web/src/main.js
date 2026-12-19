// Try page for Quote Check with Gen. Transaction plumbing reused from Brilliant Nodes' Prior Authorization with Gen try page.
import "./style.css";
import { createClient, createAccount, generatePrivateKey, abi } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
// Studio refuses a write without a fee distribution: writes go through genlayer-js 2 with a fee estimate.
import { createClient as createWriter, createAccount as createAccountW } from "genlayer-js-studio";
import { studionet as studionetW } from "genlayer-js-studio/chains";
import { ADDRESS_DEFAULT, EXPLORER, REPO, SOURCES, EXAMPLES } from "./config.js";

const params = new URLSearchParams(location.search);
const ADDRESS = /^0x[0-9a-fA-F]{40}$/.test(params.get("contract") || "") ? params.get("contract") : ADDRESS_DEFAULT;
const G = 10n ** 18n;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = String(text); return n; };
const link = (href, text) => { const a = el("a", null, text); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer nofollow"; return a; };
const RPC = studionet.rpcUrls.default.http[0];
const reader = createClient({ chain: studionet });
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const short = (e) => String((e && (e.shortMessage || e.message)) || e).slice(0, 300);
const gen = (wei) => { const n = BigInt(wei || 0); const w = n / G; const f = (n % G).toString().padStart(18, "0").replace(/0+$/, "").slice(0, 3); return `${w}${f ? "." + f : ""} GEN`; };

function plain(v) {
  if (v instanceof Map) return Object.fromEntries([...v.entries()].map(([k, x]) => [k, plain(x)]));
  if (Array.isArray(v)) return v.map(plain);
  if (typeof v === "bigint") return Number(v) > Number.MAX_SAFE_INTEGER ? v.toString() : Number(v);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
  return v;
}
async function read(functionName, args = []) {
  for (let i = 0; ; i++) {
    try { return plain(await reader.readContract({ address: ADDRESS, functionName, args })); }
    catch (e) { if (i >= 4) throw e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); }
  }
}

// ---------------------------------------------------------------- page text
$("sources").textContent = SOURCES.join(", ");
for (const id of ["repo-link", "repo-link2"]) $(id).href = REPO;
$("contract-addr").textContent = ADDRESS;
$("explorer-link").href = `${EXPLORER}/address/${ADDRESS}`;
for (const x of EXAMPLES) {
  const b = el("button", "secondary", x.label); b.type = "button";
  b.addEventListener("click", () => { $("quote").value = x.quote; $("person").value = x.person; $("url").value = x.url; formError(""); });
  $("examples").append(b);
}

// ---------------------------------------------------------------- account
let me = null;
function makeAccount() {
  let key = store.get("qc.temp.key");
  if (!key) { key = generatePrivateKey(); store.set("qc.temp.key", key); }
  const account = createAccount(key);
  me = { client: createWriter({ chain: studionetW, account: createAccountW(key) }), address: account.address };
  $("addr").textContent = account.address;
  return account.address;
}
async function faucet(address) {
  const body = `{"jsonrpc":"2.0","id":1,"method":"sim_fundAccount","params":["${address}",20000000000000000000]}`;
  const j = await (await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body })).json();
  if (j.error) throw new Error(j.error.message || "faucet error");
}
async function refreshBalance() {
  if (!me) return;
  try { $("bal").textContent = `· ${gen(await reader.getBalance({ address: me.address }))}`; } catch {}
}
const acctError = (m) => { $("acct-error").textContent = m; $("acct-error").hidden = !m; };
$("btn-acct").addEventListener("click", async () => {
  acctError(""); $("btn-acct").disabled = true;
  try {
    makeAccount();
    const bal = await reader.getBalance({ address: me.address }).catch(() => 0n);
    if (BigInt(bal) < 2n * G) { await faucet(me.address); await new Promise((x) => setTimeout(x, 1500)); }
    await refreshBalance();
    $("btn-acct").textContent = "Test account ready";
  } catch (e) { acctError(`Could not get test GEN: ${short(e)}`); $("btn-acct").disabled = false; }
});

// ---------------------------------------------------------------- the same input rules as the contract (the contract decides)
const formError = (m) => { $("form-error").textContent = m; $("form-error").hidden = !m; };
function checkInputs(q, p, u) {
  const qq = q.replace(/\s+/g, " ").trim();
  if (/\.\.\.|\u2026|\. \. \./.test(qq)) return 'The quote cannot contain "...": paste one continuous run of words.';
  if (/[\[\]]/.test(qq)) return "The quote cannot contain [added words]: paste the words exactly as written.";
  const n = qq.split(" ").filter(Boolean).length;
  if (n < 5 || n > 60) return "The quote must be 5 to 60 words.";
  if (qq.length > 420) return "The quote is too long (400 characters at most).";
  if (/[\r\n]/.test(q.trim())) return "The quote must be one line.";
  const pp = p.trim();
  if (pp.length < 2 || pp.length > 80) return "Type the person's name (2 to 80 characters).";
  const uu = u.trim();
  if (!uu.startsWith("https://")) return "The link must start with https://";
  if (uu.split("#")[0].includes("?")) return 'Remove the "?" part of the link.';
  let host = ""; try { host = new URL(uu).hostname.toLowerCase(); } catch { return "That link does not look right."; }
  if (!SOURCES.includes(host)) return `${host} is not on the list of sites.`;
  return "";
}

// ---------------------------------------------------------------- transaction life
const STEPS = [
  ["SENT", "Sent", "Signed in this browser and sent."], ["PENDING", "Queued", "Waiting for a leader."],
  ["PROPOSING", "Leader checks", "One validator reads the page and answers."],
  ["COMMITTING", "Validators check", "The others read the page on their own and vote."], ["REVEALING", "Votes counted", "Votes are opened and counted."],
  ["ACCEPTED", "Recorded", "The validators agreed; the answer is on the record."],
];
const ORDER = STEPS.map((s) => s[0]);
const BAD = { UNDETERMINED: "The validators did not agree, so nothing was recorded. This can happen when a page changes between readings.", CANCELED: "The transaction was cancelled. Nothing changed.", LEADER_TIMEOUT: "The leader did not answer in time. Nothing was recorded.", VALIDATORS_TIMEOUT: "The validators did not answer in time. Nothing was recorded." };
const statusOf = (tx) => String(tx?.statusName ?? tx?.status_name ?? "").toUpperCase();
function drawSteps(cur, failed) {
  const ol = $("steps"); ol.replaceChildren(); const at = ORDER.indexOf(cur);
  STEPS.forEach(([key, title, help], i) => { const li = el("li"); li.className = failed && i >= Math.max(at, 0) ? (i === Math.max(at, 0) ? "failed" : "todo") : i < at || (i === at && key === "ACCEPTED") ? "done" : i === at ? "now" : "todo"; li.append(el("strong", null, title), el("span", null, help)); ol.append(li); });
}
function leaderAnswer(tx) {
  try {
    const lr = tx?.consensus_data?.leader_receipt; const r = (Array.isArray(lr) ? lr[0] : lr)?.result; if (!r) return null; const p = r.payload;
    if (r.status === "rollback") return { reverted: String(typeof p === "string" ? p : (p && p.readable) || "the call was refused") };
    if (p && Array.isArray(p.raw)) return { value: plain(abi.calldata.decode(new Uint8Array(p.raw))) };
    if (p && typeof p.readable === "string") return { value: p.readable.replace(/^"|"$/g, "") };
    return null;
  } catch { return null; }
}
function votesOf(tx) { const v = tx?.consensus_data?.votes || {}; const vals = Object.values(v); const voted = vals.filter((x) => x !== "idle"); return { agree: voted.filter((x) => x === "agree").length, total: voted.length }; }

let busy = false;
async function sendCheck(q, p, u) {
  if (busy) return;
  busy = true; $("btn-check").disabled = true;
  $("life").hidden = false; $("result").replaceChildren(); $("life-what").textContent = "Checking the quote";
  $("life-hash").replaceChildren(); $("life-votes").textContent = ""; $("life-note").textContent = "Signing in this browser…"; drawSteps("", false);
  $("life").scrollIntoView({ behavior: "smooth", block: "nearest" });
  const done = () => { busy = false; $("btn-check").disabled = false; };
  let hash, fees;
  try { const e = await me.client.estimateTransactionFees(); fees = { distribution: e.distribution, feeValue: e.feeValue }; }
  catch (e) { drawSteps("SENT", true); $("life-note").textContent = short(e); return done(); }
  try { hash = await me.client.writeContract({ address: ADDRESS, functionName: "check", args: [q, p, u], value: 0n, fees }); }
  catch (e) { drawSteps("SENT", true); $("life-note").textContent = `The network did not confirm the send (${short(e)}). It may still have gone out: look at Recent checks in a minute before sending again.`; return done(); }
  $("life-hash").append(el("span", null, "Transaction "), el("code", null, hash), el("span", null, " · "), link(`${EXPLORER}/tx/${hash}`, "see it on the explorer"));
  drawSteps("SENT", false);
  let last = "SENT", fin = null; const start = Date.now();
  while (Date.now() - start < 8 * 60 * 1000) {
    $("life-note").textContent = `Sent ${Math.round((Date.now() - start) / 1000)} seconds ago. A check usually takes about half a minute.`;
    await new Promise((r) => setTimeout(r, 3000));
    let tx; try { tx = await reader.getTransaction({ hash }); } catch { continue; }
    const st = statusOf(tx); if (st && st !== last && ORDER.includes(st)) { last = st; drawSteps(st, false); }
    const noMaj = ["NO_MAJORITY", "MAJORITY_DISAGREE", "MAJORITY_TIMEOUT", "DETERMINISTIC_VIOLATION"].includes(String(tx?.resultName ?? tx?.result_name ?? "").toUpperCase());
    if ((st === "ACCEPTED" || st === "FINALIZED") && noMaj) { fin = { ok: false, st: "UNDETERMINED" }; break; }
    if (st === "ACCEPTED" || st === "FINALIZED") { fin = { ok: true, tx }; break; }
    if (BAD[st]) { fin = { ok: false, st }; break; }
  }
  done();
  if (!fin) { $("life-note").textContent = "Not finished after eight minutes. It may still finish: look at Recent checks later."; return; }
  if (!fin.ok) { drawSteps(last, true); $("life-note").textContent = BAD[fin.st]; return; }
  const a = leaderAnswer(fin.tx); const v = votesOf(fin.tx);
  if (v.total) $("life-votes").textContent = `Validator votes: ${v.agree} of the ${v.total} that voted agreed.`;
  if (a && a.reverted) { drawSteps("REVEALING", true); $("life-note").textContent = `The contract refused it: ${a.reverted}`; return; }
  const id = a && typeof a.value === "string" && /^QC-\d{6}$/.test(a.value) ? a.value : null;
  $("life-note").textContent = id ? `Recorded as ${id}.` : "Recorded.";
  refreshBalance();
  if (id) { const rec = await read("get_check", [id]).catch(() => ""); if (rec) $("result").replaceChildren(card(JSON.parse(rec), true)); }
  loadRecent(); setTimeout(loadRecent, 5000);  // the read node can lag the accepted state by a few seconds
}
$("btn-check").addEventListener("click", async () => {
  const q = $("quote").value, p = $("person").value, u = $("url").value.trim();
  const m = checkInputs(q, p, u); formError(m); if (m) return;
  if (!me) { formError('Press "Make my test account" first (step 1).'); return; }
  await sendCheck(q.trim(), p.trim(), u);
});

// ---------------------------------------------------------------- showing a check
const VERDICT = {
  YES: ["yes", "YES", "This page shows this person saying these exact words."],
  NO: ["no", "NO", null],
  UNCLEAR: ["unclear", "UNCLEAR", "Not clear from this page. Sent to the named reviewer."],
  UNREADABLE: ["unclear", "COULD NOT READ", "The page could not be read, so nothing was decided."],
};
function highlighted(passage, quote) {
  const p = el("p", "passage"); const tail = quote.slice(1);
  let i = tail ? passage.indexOf(tail) : -1;
  if (i > 0 && passage[i - 1].toLowerCase() === quote[0].toLowerCase()) {
    i -= 1; p.append("…" + passage.slice(0, i)); p.append(el("mark", null, passage.slice(i, i + quote.length))); p.append(passage.slice(i + quote.length) + "…");
  } else p.textContent = passage;
  return p;
}
function card(r, big) {
  const [cls, word, line] = VERDICT[r.verdict] || ["unclear", r.verdict, ""];
  const c = el("div", `check ${big ? "big" : ""}`);
  const head = el("div", "check-head"); head.append(el("span", `pill ${cls}`, word), el("strong", null, r.id), el("span", "small", ` ${String(r.at || "").slice(0, 16).replace("T", " ")} UTC`));
  c.append(head);
  c.append(el("blockquote", null, `“${r.quote}”`));
  const who = el("p", "small"); who.append(`Credited to ${r.person} · page: `, link(r.url, r.site)); c.append(who);
  c.append(el("p", null, line || r.reason));
  if (r.code && "ABCD".includes(r.code) && r.code.length === 1) c.append(el("p", "small", `Model's answer: ${r.code}. ${r.reason}`));
  if (r.passage) { c.append(el("p", "small", `The words were found ${r.times_found} time${r.times_found === 1 ? "" : "s"}. The passage the leader saved:`)); c.append(highlighted(r.passage, r.quote)); }
  if (r.review) {
    const rv = r.review;
    c.append(el("p", "review", rv.status === "ANSWERED" ? `Reviewer (${rv.reviewer}) answered ${rv.answer}: ${rv.note}` : `Waiting for the reviewer: ${rv.reviewer}.`));
  }
  return c;
}
async function loadRecent() {
  try { const list = JSON.parse(await read("recent", [10])); $("recent-list").replaceChildren(...(list.length ? list.map((r) => card(r, false)) : [el("p", "small", "No checks yet.")])); }
  catch (e) { $("recent-list").replaceChildren(el("p", "error", `Could not read the contract: ${short(e)}`)); }
}
$("btn-refresh").addEventListener("click", loadRecent);
$("btn-lookup").addEventListener("click", async () => {
  const id = $("lookup").value.trim().toUpperCase();
  if (!/^QC-\d{6}$/.test(id)) { $("recent-list").replaceChildren(el("p", "error", "A check number looks like QC-000001.")); return; }
  const rec = await read("get_check", [id]).catch(() => "");
  $("recent-list").replaceChildren(rec ? card(JSON.parse(rec), true) : el("p", "error", `No check ${id}.`));
});
loadRecent();
