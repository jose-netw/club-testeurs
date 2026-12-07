const CLE = 'club-admin';
let cle = localStorage.getItem(CLE) || '';
let base = null;
const site = () => location.href.replace(/admin\.html.*$/, '');

function connexion(message = '') {
  $('#contenu').innerHTML = `
    <h1>Tableau de bord</h1>
    ${CONFIG.api ? '' : '<p class="alerte">Le script Google n’est pas encore relié (champ « api » de config.js).</p>'}
    <form id="cle"><label>Clé admin<input name="cle" type="password" required></label><button class="bouton">Entrer</button></form>
    <p class="alerte">${esc(message)}</p>`;
  if (!message) $('#contenu > p.alerte:last-child').remove();
  $('#cle').onsubmit = e => {
    e.preventDefault();
    cle = e.target.cle.value.trim();
    charger('adminDonnees');
  };
}

async function charger(action, donnees = {}) {
  const r = await api(action, { cle, ...donnees });
  if (!r.ok) {
    if (r.erreur === 'cle') {
      localStorage.removeItem(CLE);
      return connexion('Clé incorrecte.');
    }
    return base ? toast('Échec, réessayez.') : connexion('Connexion impossible au script Google.');
  }
  localStorage.setItem(CLE, cle);
  base = r;
  afficher();
}

function etat(t) {
  if (t.statut === 'inscrit') return { texte: 'à autoriser', classe: 'attente' };
  if (t.statut === 'ajoute') return { texte: 'autorisé, pas encore installé', classe: 'attente', relance: 'installer' };
  const jour = ecart(t.dateRejoint, base.aujourdhui) + 1;
  const dernier = t.jours[t.jours.length - 1];
  const absent = ecart(dernier, base.aujourdhui);
  const fini = jour >= CONFIG.joursRequis;
  return {
    texte: `jour ${Math.min(jour, CONFIG.joursRequis)}/${CONFIG.joursRequis}, ${t.jours.length} pointé(s)` + (!fini && absent >= 2 ? `, absent ${absent} j` : ''),
    classe: fini ? 'ok' : absent >= 2 ? 'rate' : '',
    relance: !fini && absent >= 2 ? 'revenir' : '',
    gagne: fini && t.jours.length >= CONFIG.joursActifsCadeau
  };
}

function lienRelance(p, a, type) {
  let n = p.whatsapp.replace(/\D/g, '');
  if (n.startsWith('0') && n.length === 10) n = '33' + n.slice(1);
  const texte = type === 'installer'
    ? `Bonjour ${p.prenom}, votre accès pour tester ${a.nom} est prêt 🎉 Tout est expliqué ici : ${site()}#moi=${p.token}`
    : `Bonjour ${p.prenom}, petit rappel pour le test de ${a.nom} 🙂 Ouvrez l’appli puis pointez ici : ${site()}#moi=${p.token}`;
  return `https://wa.me/${n}?text=${encodeURIComponent(texte)}`;
}

function bloc(a) {
  const tests = base.tests.filter(t => t.appli === a.id);
  if (!tests.length) return `<section class="carte"><div class="titre">${logo(a)}<h3>${esc(a.nom)}</h3></div><p class="petit">Aucun testeur pour l’instant.</p></section>`;
  const rejoints = tests.filter(t => t.statut === 'rejoint').length;
  const attente = tests.filter(t => t.statut === 'inscrit').length;
  const lignes = tests.map(t => {
    const p = base.testeurs.find(x => x.id === t.id);
    if (!p) return '';
    const e = etat(t);
    const filleuls = base.testeurs.filter(x => x.parrain === p.id).length;
    return `<li data-id="${esc(p.id)}">
      <div><b>${esc(p.prenom)}</b> <small>${esc(p.email)}${filleuls ? ` · a invité ${filleuls}` : ''}</small><br><span class="etat ${e.classe}">${esc(e.texte)}</span></div>
      <div class="actions">
        ${e.relance && p.whatsapp ? `<a class="mini" target="_blank" rel="noopener" href="${lienRelance(p, a, e.relance)}">Relancer</a>` : ''}
        <button class="mini" data-lien="${esc(p.token)}">Son lien</button>
        ${e.gagne ? `<button class="mini" data-cadeau>${t.cadeau ? '🎁 remis' : 'Cadeau à remettre'}</button>` : ''}
      </div></li>`;
  }).join('');
  return `<section class="carte" data-appli="${a.id}">
    <div class="titre">${logo(a)}<h3>${esc(a.nom)}</h3></div>
    <p><b>${rejoints} / ${CONFIG.testeursRequis}</b> testeurs installés · ${tests.length} inscrit(s)</p>
    <progress max="${CONFIG.testeursRequis}" value="${rejoints}"></progress>
    ${attente ? `<button class="bouton" data-copier>1. Copier les ${attente} e-mail(s) à ajouter</button>
      <button class="bouton vert" data-ajoutes>2. Je les ai ajoutés dans la Play Console</button>` : ''}
    <ul class="liste">${lignes}</ul>
  </section>`;
}

function afficher() {
  const noms = { bug: '🐞', idee: '💡', avis: '💬' };
  const prenom = id => (base.testeurs.find(p => p.id === id) || {}).prenom || '?';
  const tries = [...CONFIG.applis].sort((a, b) =>
    base.tests.filter(t => t.appli === b.id).length - base.tests.filter(t => t.appli === a.id).length);
  $('#contenu').innerHTML = `
    <h1>Tableau de bord</h1>
    <p>${base.testeurs.length} personne(s) inscrite(s) · <button class="lien" id="maj">Actualiser</button> · <button class="lien" id="sortir">Déconnexion</button></p>
    <button class="bouton" id="partager">📣 Copier le message d’invitation</button>
    ${tries.map(bloc).join('')}
    <h2>Retours des testeurs</h2>
    ${base.avis.length ? [...base.avis].reverse().map(v =>
      `<div class="carte"><small>${noms[v.type] || '💬'} ${esc(appli(v.appli).nom)} · ${esc(prenom(v.id))} · ${esc(v.date)}</small><p>${esc(v.message)}</p></div>`).join('')
      : '<p class="petit">Rien pour le moment.</p>'}`;

  $('#maj').onclick = () => charger('adminDonnees');
  $('#sortir').onclick = () => { localStorage.removeItem(CLE); base = null; connexion(); };
  $('#partager').onclick = () => copier(
    `Bonjour ! 👋 José a besoin de vous ! 🙏

J’ai créé des applications Android et je voudrais les publier sur le Play Store. Mais avant de l’autoriser, Google exige que chaque application soit essayée par au moins ${CONFIG.testeursRequis} personnes pendant ${CONFIG.joursRequis} jours d’affilée. Sans testeurs, elles ne peuvent pas sortir.

Concrètement : vous choisissez les applis à essayer (l’idéal, c’est de prendre les ${CONFIG.applis.length} !), vous les ouvrez quelques minutes par jour et vous me dites ce que vous en pensez. Il faut un téléphone Android, et il y a des cadeaux pour les testeurs 🎁

Inscription en 1 minute : ${site()}

Merci ! José`,
    'Message copié : collez-le dans WhatsApp.');

  document.querySelectorAll('section[data-appli]').forEach(s => {
    const id = s.dataset.appli;
    const attente = base.tests.filter(t => t.appli === id && t.statut === 'inscrit').map(t => t.id);
    const copie = s.querySelector('[data-copier]');
    if (copie) copie.onclick = () => copier(
      base.testeurs.filter(p => attente.includes(p.id)).map(p => p.email).join(', '),
      'E-mails copiés : collez-les dans la liste de testeurs.');
    const ok = s.querySelector('[data-ajoutes]');
    if (ok) ok.onclick = () => {
      if (confirm('Avez-vous bien ajouté et enregistré ces adresses dans la Play Console ?')) charger('adminAjoutes', { appli: id, ids: attente });
    };
    s.querySelectorAll('[data-lien]').forEach(b => b.onclick = () => copier(`${site()}#moi=${b.dataset.lien}`));
    s.querySelectorAll('[data-cadeau]').forEach(b => b.onclick = () => charger('adminCadeau', { appli: id, id: b.closest('li').dataset.id }));
  });
}

if (cle && CONFIG.api) charger('adminDonnees');
else connexion();
