
{
const STOP = new Set(["a", "au", "aux", "avec", "avoir", "bien", "ca", "ce", "ceci", "cela", "ces", "cet", "cette", "chez", "comme", "comment", "dans", "de", "des", "dois", "doit", "du", "elle", "en", "entre", "est", "est-ce", "et", "ete", "etre", "faire", "fait", "faut", "il", "ils", "je", "la", "le", "les", "leur", "lui", "ma", "mais", "me", "mes", "moins", "mon", "ne", "ni", "nous", "on", "ont", "ou", "où", "par", "pas", "peut", "plus", "pour", "puis", "qu", "que", "quel", "quelle", "quelles", "quels", "qui", "quoi", "sa", "sans", "se", "ses", "si", "son", "sont", "sous", "suis", "sur", "ta", "te", "tes", "ton", "trouve", "trouvent", "très", "tu", "un", "une", "vers", "vos", "votre", "vous", "y", "ça", "été", "être"]), SYN = {"moteur": ["engine", "lehman"], "moteurs": ["engine", "lehman"], "diesel": ["moteur", "engine"], "surchauffe": ["overheat", "overheating", "temperature", "chauffe"], "chauffe": ["surchauffe", "overheat", "temperature"], "temperature": ["temp", "overheat"], "demarre": ["start", "demarrage", "starter"], "demarrage": ["start", "starter"], "demarreur": ["starter"], "batterie": ["battery"], "batteries": ["battery"], "toilettes": ["toilet", "head", "wc"], "toilette": ["toilet", "head"], "wc": ["toilet", "head", "toilettes"], "chasse": ["flush"], "ancre": ["anchor", "guindeau", "windlass"], "guindeau": ["windlass", "anchor"], "treuil": ["windlass", "guindeau"], "pompe": ["pump"], "turbine": ["impeller", "rouet"], "rouet": ["impeller", "turbine"], "anode": ["zinc", "zincs"], "anodes": ["zinc", "zincs"], "zinc": ["anode"], "filtre": ["filter"], "filtres": ["filter"], "gazole": ["fuel", "diesel", "carburant"], "gasoil": ["fuel", "diesel", "gazole"], "carburant": ["fuel", "gazole"], "huile": ["oil"], "vidange": ["oil", "change", "huile"], "eau": ["water"], "fuite": ["leak"], "fuites": ["leak"], "incendie": ["fire", "feu", "extincteur"], "feu": ["fire", "incendie"], "extincteur": ["extinguisher"], "radio": ["vhf"], "pilote": ["autopilot", "ap44"], "traceur": ["chartplotter", "plotter", "lowrance", "gps"], "gilet": ["jacket", "pfd", "gilets"], "gilets": ["jacket", "pfd"], "quai": ["shore", "dock"], "secteur": ["shore", "220", "120v"], "climatisation": ["air", "conditioning", "clim"], "clim": ["climatisation", "air"], "helice": ["propeller", "prop"], "helices": ["propeller"], "gouvernail": ["rudder"], "safran": ["rudder", "gouvernail"], "inverseur": ["transmission", "gear"], "inverseurs": ["transmission"], "courroie": ["belt"], "alternateur": ["alternator"], "echangeur": ["exchanger", "heat"], "thermostat": ["thermostat"], "injection": ["injection", "injector"], "purge": ["bleed", "bleeding", "purger"], "purger": ["bleed", "purge"], "disjoncteur": ["breaker"], "disjoncteurs": ["breaker"], "tableau": ["panel"], "chargeur": ["charger"], "onduleur": ["inverter"], "convertisseur": ["inverter"], "groupe": ["generator", "genset"], "cale": ["bilge"], "alarme": ["alarm"], "niveau": ["level", "high"], "voie": ["water", "leak", "taking"], "naufrage": ["sinking", "mayday"], "remorquage": ["tow", "towing"], "priorite": ["give", "way", "stand"], "feux": ["lights", "light"], "brume": ["fog"], "brouillard": ["fog", "brume"], "cuisiniere": ["cooktop", "stove"], "plaque": ["cooktop"], "induction": ["cooktop", "induction"], "stereo": ["stereo", "fusion"], "carte": ["chart"], "profondeur": ["depth", "sonar"], "sondeur": ["sonar", "depth"], "compas": ["compass"], "jauges": ["gauges", "gauge"], "jauge": ["gauge"], "pression": ["pressure"], "tours": ["rpm"], "regime": ["rpm"], "cuve": ["tank"], "reservoir": ["tank"], "reservoirs": ["tank"], "eaux": ["water"], "noires": ["holding", "black"], "pont": ["deck"], "flybridge": ["flybridge", "fly"], "fly": ["flybridge"], "barre": ["helm", "steering", "wheel"], "direction": ["steering"], "hublot": ["port", "window"], "cabine": ["cabin"], "carre": ["saloon"], "salon": ["saloon"], "plan": ["map", "layout", "where"], "ou": ["where"], "vanne": ["seacock", "valve"], "vannes": ["seacock"], "passe": ["through", "hull"], "coque": ["hull"], "camera": ["video", "camera"]}, SKIP = {}, T = {"results": "Résultats", "for": "{n} pour « {q} »", "none": "Aucun résultat. Essayez d'autres mots, comme le nom de l'équipement ou ce que vous voyez.", "emergency": "Urgence", "note": "Fiche bateau", "photo": "Photo", "diagram": "Schéma", "manual": "Manuel (en anglais)"}, ROOTP = "../";
const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const stem = w => w.length > 4 ? w.replace(/(ements|ement|ees|ee|es|s|x|e)$/, "") : w;
const toks = s => (fold(s).replace(/œ/g, "oe").match(/[a-z0-9]+/g) || []);
const docs = window.SUGARDOLL_DOCS.concat(window.SD_MAN || []), N = docs.length, df = new Map(), lens = [];
const fields = [["t",2.5],["s",2.0],["k",1.5],["x",1.0]];
docs.forEach((d, i) => {
  const tf = new Map(); let len = 0;
  for (const [f, w] of fields) for (const t of toks(d[f] || "")) { const s = stem(t); tf.set(s, (tf.get(s)||0) + w); len += w; }
  d._tf = tf; d._low = fold(d.x || ""); d._tt = new Set(toks(d.t || "").map(stem)); lens.push(len);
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
    const ws = words.map(stem); if (ws.length) s *= 1 + .4 * ws.filter(w => d._tt.has(w)).length / ws.length;   // query words in the title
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
  const ft = fold(text); let i = -1; for (const w of words) { i = ft.indexOf(w); if (i >= 0) break; }
  const start = Math.max(0, i - 70), sn = (start ? "…" : "") + text.slice(start, start + 230) + (text.length > start + 230 ? "…" : "");
  const f = fold(sn), on = new Array(sn.length).fill(false);
  for (const w of words) if (w.length > 2) { let j = 0; while ((j = f.indexOf(w, j)) >= 0) { for (let k = j; k < j + w.length; k++) on[k] = true; j += w.length; } }
  let h = "", m = false;
  for (let k = 0; k < sn.length; k++) { if (on[k] !== m) { h += m ? "</mark>" : "<mark>"; m = on[k]; } h += esc(sn[k]); }
  return h + (m ? "</mark>" : "");
}
function tag(d){
  if (d.kind === "kb") return d.u === "critical" ? '<span class="tag sos">' + T.emergency + '</span>' : '<span class="tag note">' + T.note + '</span>';
  if (d.kind === "figure") return '<span class="tag pic">' + (d.s === "photo" ? T.photo : T.diagram) + "</span>";
  return '<span class="tag manual">' + T.manual + ' · ' + esc(d.w) + "</span>";
}
const href = d => d.kind === "kb" || d.kind === "figure" ? d.url : ROOTP + d.url;
const input = document.getElementById("q"), out = document.getElementById("results"), home = document.getElementById("home");
function run(){
  const q = input.value.trim();
  if (!q) { out.innerHTML = ""; home.hidden = false; history.replaceState(null, "", location.pathname); return; }
  home.hidden = true; history.replaceState(null, "", "#q=" + encodeURIComponent(q));
  const r = search(q, 16);
  let h = '<div class="rhead"><h2>' + T.results + '</h2><span>' + T.for.replace("{n}", r.hits.length).replace("{q}", esc(q)) + "</span></div>";
  if (!r.hits.length) h += '<p class="none">' + T.none + '</p>';
  h += r.hits.map(d => '<a class="hit" href="' + href(d) + '"><div>' + tag(d) + '<span class="t">' + esc(d.t) + "</span>" +
    (d.kind === "kb" && d.s !== "Summary" && d.s !== "Résumé" ? '<div class="w">' + esc(d.s) + "</div>" : "") +
    "<p>" + snippet(d.x, r.words) + "</p></div>" + (d.img ? '<img loading="lazy" src="' + ROOTP + d.img + '" alt="">' : "") + "</a>").join("");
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
