
{
const msg = document.getElementById("off-msg"), btn = document.getElementById("off-save"), how = document.getElementById("off-how");
const bar = document.getElementById("off-bar");
const standalone = window.navigator.standalone || matchMedia("(display-mode: standalone)").matches;
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const mb = n => (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " MB";
const T = window.SD_OFF, B = new URL(window.SD_ROOT || "./", location.href).href;
const fmt = (s, ...a) => s.replace(/\{([a-d])\}/g, (_, k) => a["abcd".indexOf(k)]);
async function status() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext || !window.caches) {
    msg.textContent = T.noSW;
    return;
  }
  let list;
  try { list = await (await fetch(new URL("offline-files.json", B), {cache: "no-store"})).json(); }
  catch (e) { list = null; }
  const c = await caches.open("sugardoll");
  if (!list) { const r = await c.match(new URL("offline-files.json", B).href); list = r ? await r.json() : null; }
  if (!list) { msg.textContent = T.cantCheck; return; }
  let have = 0, bytes = 0;
  for (const f of list.files) if (await c.match(new URL(f.p, B).href)) { have++; bytes += f.s; }
  const all = have === list.files.length;
  if (all) msg.textContent = fmt(T.allSaved, mb(list.bytes));
  else if (ios && !standalone) msg.textContent = T.addFirst;
  else msg.textContent = fmt(T.partial, have, list.files.length, mb(bytes), mb(list.bytes));
  how.hidden = all || !(ios && !standalone);
  btn.hidden = all || (ios && !standalone);
  btn.onclick = () => saveAll(list);
}
async function saveAll(list) {
  btn.disabled = true; bar.parentElement.hidden = false;
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  const c = await caches.open("sugardoll");
  let done = 0, failed = 0;
  for (const f of list.files) {
    const url = new URL(f.p, B).href;
    try {
      if (!(await c.match(url))) { const r = await fetch(url, {cache: "reload"}); if (!r.ok) throw 0; await c.put(url, r); }
    } catch (e) { failed++; }
    done += f.s; bar.style.width = (100 * done / list.bytes).toFixed(1) + "%";
    btn.textContent = fmt(T.saving, mb(done), mb(list.bytes));
  }
  try { await c.put(new URL("offline-files.json", B).href, new Response(JSON.stringify(list))); } catch (e) {}
  btn.disabled = false; btn.textContent = T.saveBtn; bar.parentElement.hidden = true;
  if (failed) msg.textContent = fmt(T.failed, failed);
  else status();
}
status();
}
