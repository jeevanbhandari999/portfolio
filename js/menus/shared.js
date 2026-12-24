/* ─────────────────────────────────────────
   App menus: shared pieces
   Used by the other files in this folder.
   ───────────────────────────────────────── */

const visit = (url) => window.open(url, '_blank', 'noopener');
const contactLink = (word) => [...tpl('contact').querySelectorAll('.start-list a')].find((a) => a.href.includes(word)).href;
const GITHUB_URL = contactLink('github.com');
const LINKEDIN_URL = contactLink('linkedin.com');
const RESUME_URL = tpl('resume').querySelector('a[download]').getAttribute('href');

async function copyAs(text, what) {
  toast((await copyText(text)) ? `${what} copied` : `Couldn't copy the ${what.toLowerCase()}`);
}
function downloadResume() {
  const a = document.createElement('a');
  a.href = RESUME_URL;
  a.download = '';
  a.click();
}
const press = (win, sel) => $(sel, win)?.click();
const go = (...ids) => ids.map((id) => ({ label: APPS[id].title, run: () => openApp(id) }));

// Edit: Copy works on selected text, Select All selects what's in the window
function editMenu(...extra) {
  return {
    title: 'Edit',
    items: (win) => {
      const picked = String(getSelection());
      return [
        { label: 'Copy', disabled: !picked.trim(), run: () => copyAs(picked, 'Text') },
        { label: 'Select All', run: () => getSelection().selectAllChildren($('.win-body', win)) },
        ...(extra.length ? [null] : []),
        ...extra.map(([label, what, text]) => ({ label, run: () => copyAs(text(win), what) })),
      ];
    },
  };
}
const resumeItems = () => [
  { label: 'Download Résumé', run: downloadResume },
  { label: 'Open Résumé', run: () => openApp('resume') },
];
