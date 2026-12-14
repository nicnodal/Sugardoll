
{
const STOP = new Set(["a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do", "does", "doesnt", "dont", "for", "from", "how", "i", "if", "im", "in", "into", "is", "isnt", "it", "it's", "its", "me", "my", "of", "on", "or", "our", "should", "so", "that", "the", "their", "then", "there", "these", "this", "to", "was", "we", "what", "when", "where", "which", "who", "why", "will", "with", "wont", "you", "your"]), SYN = {"toilet": ["head", "macerator", "masterflush"], "head": ["toilet"], "ac": ["air", "conditioner"], "aircon": ["air", "conditioner"], "overheat": ["overheating", "temperature", "coolant"], "overheating": ["temperature", "coolant", "raw", "water"], "hot": ["overheating", "temperature"], "start": ["starting", "crank", "starter"], "crank": ["starter", "start"], "dead": ["battery", "breaker", "power"], "radio": ["vhf"], "mayday": ["distress", "dsc"], "sos": ["distress", "mayday"], "anchor": ["windlass", "winch", "rode"], "winch": ["windlass", "anchor"], "gps": ["chartplotter", "lowrance", "garmin"], "plotter": ["chartplotter", "lowrance"], "autopilot": ["ap44", "nac"], "smoke": ["smoking", "exhaust"], "leak": ["leaking", "water", "bilge"], "sinking": ["water", "bilge", "flooding", "mayday"], "fuel": ["filter", "racor", "diesel"], "power": ["rpm", "electrical"], "charger": ["xantrex", "truecharge"], "shore": ["shore", "polarity", "pedestal"], "gear": ["transmission"], "slipping": ["transmission", "clutch"], "fridge": ["refrigerator"], "stove": ["cooktop", "induction"], "cooktop": ["induction", "empava"], "generator": ["genset", "generator"], "batteries": ["battery"], "breaker": ["circuit"], "lights": ["light", "navigation", "masthead", "sternlight"], "light": ["navigation", "masthead"], "horn": ["whistle", "blast", "signal"], "blast": ["blasts", "signal"], "fog": ["restricted", "visibility"], "right": ["give", "stand"], "music": ["stereo", "fusion", "bluetooth"], "bluetooth": ["stereo", "fusion"]}, SKIP = {"anchor": ["alarm", "drag", "fog", "light", "lights", "signal"]};
const stem = w => w.length > 4 ? w.replace(/(ing|edly|ed|es|s)$/, "") : w;
const toks = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []);
const docs = window.SUGARDOLL_DOCS, N = docs.length, df = new Map(), lens = [];
const fields = [["t",2.5],["s",2.0],["k",1.5],["x",1.0]];
docs.forEach((d, i) => {
  const tf = new Map(); let len = 0;
  for (const [f, w] of fields) for (const t of toks(d[f] || "")) { const s = stem(t); tf.set(s, (tf.get(s)||0) + w); len += w; }
  d._tf = tf; d._low = (d.x || "").toLowerCase(); lens.push(len);
  for (const s of tf.keys()) df.set(s, (df.get(s)||0) + 1);
});
const avg = lens.reduce((a,b)=>a+b,0) / N;
function terms(q){
  const words = toks(q).filter(w => !STOP.has(w) && w.length > 1), out = [...words];
  for (const w of words) { if ((SKIP[w]||[]).some(x => words.includes(x))) continue; out.push(...(SYN[w]||[])); }
  return {words, terms:[...new Set(out.map(stem))]};
}
function search(q, k){
  const {words, terms:ts} = terms(q); if (!ts.length) return {hits:[], words};
  const pairs = words.slice(1).map((w,i) => words[i] + " " + w);
  const scored = [];
  docs.forEach((d, i) => {
    let s = 0;
    for (const t of ts) { const f = d._tf.get(t); if (!f) continue;
      const idf = Math.log(1 + (N - df.get(t) + .5) / (df.get(t) + .5));
      s += idf * f * 2.2 / (f + 1.2 * (.25 + .75 * lens[i] / avg)); }
    if (!s) return;
    for (const p of pairs) if (d._low.includes(p)) s *= 1.25;
    s *= d.kind === "kb" ? 1.15 : d.kind === "figure" ? .9 : 1;
    if (d.u === "critical") s *= 1.1;
    scored.push([s, d]);
  });
  scored.sort((a,b) => b[0] - a[0]);
  const per = {}, out = []; let figs = 0;
  for (const [s, d] of scored) {
    if (d.kind === "figure") { if (figs >= 3) continue; figs++; }
    if ((per[d.src]||0) >= 2) continue; per[d.src] = (per[d.src]||0) + 1;
    out.push(d); if (out.length >= k) break;
  }
  return {hits: out, words};
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function snippet(text, words){
  let i = -1; for (const w of words) { i = text.toLowerCase().indexOf(w); if (i >= 0) break; }
  const start = Math.max(0, i - 70), sn = (start ? "…" : "") + text.slice(start, start + 230) + (text.length > start + 230 ? "…" : "");
  let h = esc(sn);
  for (const w of words) if (w.length > 2) h = h.replace(new RegExp("(" + w.replace(/[^a-z0-9]/g,"") + ")", "ig"), "<mark>$1</mark>");
  return h;
}
function tag(d){
  if (d.kind === "kb") return d.u === "critical" ? '<span class="tag sos">Emergency</span>' : '<span class="tag note">Boat note</span>';
  if (d.kind === "figure") return '<span class="tag pic">' + (d.s === "photo" ? "Photo" : "Diagram") + "</span>";
  return '<span class="tag manual">Manual · ' + esc(d.w) + "</span>";
}
const input = document.getElementById("q"), out = document.getElementById("results"), home = document.getElementById("home");
function run(){
  const q = input.value.trim();
  if (!q) { out.innerHTML = ""; home.hidden = false; history.replaceState(null, "", location.pathname); return; }
  home.hidden = true; history.replaceState(null, "", "#q=" + encodeURIComponent(q));
  const r = search(q, 16);
  let h = '<div class="rhead"><h2>Results</h2><span>' + r.hits.length + " for “" + esc(q) + "”</span></div>";
  if (!r.hits.length) h += '<p class="none">Nothing matched. Try other words, like the equipment name or what you see.</p>';
  h += r.hits.map(d => '<a class="hit" href="' + d.url + '"><div>' + tag(d) + '<span class="t">' + esc(d.t) + "</span>" +
    (d.kind === "kb" && d.s !== "Summary" ? '<div class="w">' + esc(d.s) + "</div>" : "") +
    "<p>" + snippet(d.x, r.words) + "</p></div>" + (d.img ? '<img loading="lazy" src="' + d.img + '" alt="">' : "") + "</a>").join("");
  out.innerHTML = h;
}
let timer; input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 140); });
document.getElementById("f").addEventListener("submit", e => { e.preventDefault(); run(); input.blur(); });
for (const b of document.querySelectorAll(".sug button")) b.addEventListener("click", () => { input.value = b.textContent; run(); out.scrollIntoView(); });
const m = location.hash.match(/^#q=(.*)/); if (m) { input.value = decodeURIComponent(m[1]); run(); }
if (innerWidth < 700) for (const d of document.querySelectorAll("details.sys")) d.open = false;
const openSys = () => { const t = location.hash.match(/^#sys-[a-z]+$/) && document.querySelector(location.hash); if (t) { t.open = true; t.scrollIntoView(); } };
openSys(); addEventListener("hashchange", openSys);
const strip = document.querySelector(".strip");
for (const b of document.querySelectorAll(".stripnav button"))
  b.addEventListener("click", () => strip.scrollBy({left: (b.dataset.d === "1" ? 1 : -1) * strip.clientWidth * .8, behavior: "smooth"}));
}
