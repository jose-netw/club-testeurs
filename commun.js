const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const appli = id => CONFIG.applis.find(a => a.id === id) || { id, nom: id, paquet: '', emoji: '📱', resume: '' };
const logo = a => a.icone ? `<img class="logo" src="${a.icone}" alt="">` : `<span class="logo">${a.emoji}</span>`;
const ecart = (debut, fin) => Math.round((Date.parse(fin) - Date.parse(debut)) / 86400000);

async function api(action, donnees = {}) {
  try {
    // pas d'en-tête Content-Type : évite la requête préliminaire refusée par Apps Script
    const r = await fetch(CONFIG.api, { method: 'POST', body: JSON.stringify({ action, ...donnees }) });
    return await r.json();
  } catch (e) {
    return { ok: false, erreur: 'reseau' };
  }
}

function toast(texte) {
  const t = $('#toast');
  t.textContent = texte;
  t.classList.add('visible');
  clearTimeout(toast.minuteur);
  toast.minuteur = setTimeout(() => t.classList.remove('visible'), 3500);
}

async function copier(texte, message = 'Copié !') {
  try {
    await navigator.clipboard.writeText(texte);
    toast(message);
  } catch (e) {
    prompt('Copiez ce texte :', texte);
  }
}
