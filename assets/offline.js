
{
const msg = document.getElementById("off-msg"), btn = document.getElementById("off-save"), how = document.getElementById("off-how");
const bar = document.getElementById("off-bar");
const standalone = window.navigator.standalone || matchMedia("(display-mode: standalone)").matches;
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const mb = n => (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " MB";
async function status() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext || !window.caches) {
    msg.textContent = "This copy is served from the boat's own computer, so it already works without internet while on the boat WiFi. To keep a copy on the iPad itself, open the online version (https) and add it to the Home Screen.";
    return;
  }
  let list;
  try { list = await (await fetch("offline-files.json", {cache: "no-store"})).json(); }
  catch (e) { list = null; }
  const c = await caches.open("sugardoll");
  if (!list) { const r = await c.match(new URL("offline-files.json", location.href).href); list = r ? await r.json() : null; }
  if (!list) { msg.textContent = "Couldn't check the saved copy right now."; return; }
  let have = 0, bytes = 0;
  for (const f of list.files) if (await c.match(new URL(f.p, location.href).href)) { have++; bytes += f.s; }
  const all = have === list.files.length;
  if (all) msg.textContent = "Everything is saved on this device (" + mb(list.bytes) + "). It works with no internet.";
  else if (ios && !standalone) msg.textContent = "To keep the whole library on the iPad, add it to the Home Screen first:";
  else msg.textContent = have + " of " + list.files.length + " files saved (" + mb(bytes) + " of " + mb(list.bytes) + "). Save the rest to use everything offline, including all the manuals.";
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
    const url = new URL(f.p, location.href).href;
    try {
      if (!(await c.match(url))) { const r = await fetch(url, {cache: "reload"}); if (!r.ok) throw 0; await c.put(url, r); }
    } catch (e) { failed++; }
    done += f.s; bar.style.width = (100 * done / list.bytes).toFixed(1) + "%";
    btn.textContent = "Saving… " + mb(done) + " of " + mb(list.bytes);
  }
  try { await c.put(new URL("offline-files.json", location.href).href, new Response(JSON.stringify(list))); } catch (e) {}
  btn.disabled = false; btn.textContent = "Save everything on this device"; bar.parentElement.hidden = true;
  if (failed) msg.textContent = failed + " files didn't download. Check the WiFi and tap the button again.";
  else status();
}
status();
}
