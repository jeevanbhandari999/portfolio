/* ─────────────────────────────────────────
   Toast
   The short message at the bottom of the screen, and copying text.
   ───────────────────────────────────────── */

const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

// Copy synchronously inside the click/keypress first (works everywhere, no
// permission prompt), then fall back to the async Clipboard API with a timeout
// so a stuck permission request can never leave the user without feedback.
async function copyText(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  if (ok) return true;
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(reject, 1200)),
    ]);
    return true;
  } catch {
    return false;
  }
}
