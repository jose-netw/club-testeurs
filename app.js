const CLE = 'club-testeur';
let moi = null;

// lien personnel (#moi=...) et parrainage (?p=...)
const lienPerso = location.hash.match(/^#moi=([a-f0-9]+)$/);
if (lienPerso) {
  localStorage.setItem(CLE, lienPerso[1]);
  history.replaceState(null, '', location.pathname);
}
const parrain = new URLSearchParams(location.search).get('p') || '';
const adresse = () => location.origin + location.pathname;

const ERREURS = {
  deja: 'Cette adresse est déjà inscrite. Utilisez votre lien personnel, ou demandez-le à la personne qui vous a invité.',
  champs: 'Vérifiez le prénom, l’adresse e-mail, le choix d’au moins une appli et la case d’accord.',
  reseau: 'Pas de connexion. Réessayez dans un instant.',
  complet: 'Les inscriptions sont complètes, merci !'
};
const erreur = r => toast(ERREURS[r.erreur] || 'Une erreur est survenue. Réessayez.');

const cartesCadeaux = () => CONFIG.cadeaux.map(c =>
  `<div class="cadeau"><span>${c.icone}</span><div><b>${esc(c.titre)}</b><p>${esc(c.texte)}</p></div></div>`).join('');

const choixApplis = applis => applis.map(a => `
  <label class="choix">
    <input type="checkbox" name="appli" value="${a.id}">
    ${logo(a)}
    <span><b>${esc(a.nom)}</b>${a.priorite ? ' <em>recherche testeurs en priorité</em>' : ''}<small>${esc(a.resume)}</small>${compteur(a.id)}</span>
  </label>`).join('');

let compteurs = null; // totaux par appli, null tant que le script ne les a pas donnés
function afficherCompteurs() {
  if (!compteurs) return;
  document.querySelectorAll('[data-compteur]').forEach(e => {
    const c = compteurs[e.dataset.compteur] || { inscrits: 0, enTest: 0 };
    const reste = CONFIG.testeursRequis - c.inscrits;
    e.textContent = `👥 ${c.inscrits} inscrit${c.inscrits > 1 ? 's' : ''}, ${c.enTest} en cours de test · `
      + (reste > 0 ? `il en manque ${reste} sur ${CONFIG.testeursRequis}` : `objectif de ${CONFIG.testeursRequis} atteint 🎉`);
  });
}
async function chargerCompteurs() {
  if (!CONFIG.api) return;
  const r = await api('compteurs');
  if (!r.ok) return;
  compteurs = r.compteurs;
  afficherCompteurs();
}
const compteur = id => `<small class="compteur" data-compteur="${id}"></small>`;

const coches = form => [...form.querySelectorAll('input[name=appli]:checked')].map(i => i.value);

function pageAccueil() {
  $('#contenu').innerHTML = `
    <header class="hero">
      <img src="icons/club.png" alt="" width="72" height="72">
      <h1>Devenez testeur en avant-première</h1>
      <p>Essayez une nouvelle application ${CONFIG.joursRequis} jours, dites ce que vous en pensez, et profitez des avantages réservés aux testeurs.</p>
      <a class="bouton clair" href="#inscription">Je participe</a>
    </header>

    <section class="carte aide video-accueil">
      <h2>🎬 Tout comprendre en 3 minutes</h2>
      <p class="petit">Je vous explique moi-même comment devenir testeur, pas à pas. Pensez à mettre le son 🔊</p>
      <video src="video/mode-emploi.mp4" poster="video/apercu.jpg" controls playsinline preload="metadata"></video>
    </section>

    <h2>Vos cadeaux</h2>
    ${cartesCadeaux()}
    <p class="petit">Débloqués après ${CONFIG.joursRequis} jours de test, avec au moins ${CONFIG.joursActifsCadeau} jours pointés. Ils ne dépendent jamais d’une note ou d’un avis positif.</p>

    <h2>Comment ça marche</h2>
    <ol class="etapes">
      <li><b>Choisissez</b> vos applications : l’idéal est de prendre les ${CONFIG.applis.length}.</li>
      <li><b>Patientez</b> le temps que votre adresse soit autorisée sur Google Play.</li>
      <li><b>Installez</b> depuis le Play Store avec le lien qui apparaîtra ici.</li>
      <li><b>Ouvrez l’appli</b> chaque jour ou presque pendant ${CONFIG.joursRequis} jours, et pointez ici. Ne la désinstallez pas avant la fin.</li>
    </ol>
    <p class="alerte">📱 Il faut un téléphone ou une tablette <b>Android</b>. Les iPhone ne peuvent pas participer.</p>

    <h2 id="inscription">Inscription</h2>
    <form id="form">
      <fieldset><legend>Quelles applis voulez-vous tester ?</legend>
        <div class="alerte">⭐ <b>L’idéal : prenez les ${CONFIG.applis.length} !</b> Chaque appli a besoin de ${CONFIG.testeursRequis} testeurs : en les prenant toutes, vous les aidez toutes à sortir. Une seule, c’est déjà un grand coup de main.
          <button type="button" class="bouton clair bord" id="tout">Je prends les ${CONFIG.applis.length}</button></div>
        ${choixApplis(CONFIG.applis)}</fieldset>
      <label>Prénom<input name="prenom" required maxlength="40" autocomplete="given-name"></label>
      <label>Adresse Gmail utilisée sur le Play Store
        <input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="prenom@gmail.com">
        <small>Pour la trouver : ouvrez le Play Store et touchez votre photo en haut à droite.</small></label>
      <fieldset class="rappels"><legend>Comment voulez-vous recevoir les rappels ?</legend>
        <label class="choix"><input type="radio" name="rappel" value="email" checked> ✉️ Par e-mail, à la même adresse Gmail que le Play Store</label>
        <label class="choix"><input type="radio" name="rappel" value="whatsapp"> 💬 Sur WhatsApp</label>
        <label id="champ-wa" hidden>Votre numéro WhatsApp<input name="whatsapp" type="tel" maxlength="20" autocomplete="tel" placeholder="06 12 34 56 78"></label>
      </fieldset>
      <label class="accord"><input type="checkbox" name="accord" required>
        <span>J’accepte que mon prénom, mon adresse e-mail, mon numéro s’il est indiqué et mon suivi de test soient enregistrés pour organiser ce test, que mon e-mail soit ajouté à la liste des testeurs sur Google Play, et de recevoir les rappels du test par le moyen choisi ci-dessus.</span></label>
      <button class="bouton" ${CONFIG.api ? '' : 'disabled'}>${CONFIG.api ? 'Je deviens testeur' : 'Inscriptions bientôt ouvertes'}</button>
    </form>

    <details><summary>Que deviennent mes données ?</summary>
      <p>Elles sont enregistrées dans un tableau Google privé, lu uniquement par le développeur des applications. Elles ne sont ni vendues ni utilisées pour de la publicité. Elles sont effacées au plus tard 6 mois après la fin des tests, sauf les noms nécessaires pour tenir les cadeaux promis. Vous pouvez tout effacer à tout moment avec le bouton « Supprimer mes données » de votre suivi, ou le demander à la personne qui vous a invité.</p></details>
    <p class="petit centre">Déjà inscrit ? Ouvrez votre lien personnel pour retrouver votre suivi.</p>`;

  chargerCompteurs();
  afficherCompteurs();

  $('#tout').onclick = () => $('#form').querySelectorAll('input[name=appli]').forEach(i => i.checked = true);
  $('#form').querySelectorAll('input[name=rappel]').forEach(r => r.onchange = () => {
    const wa = $('#form').rappel.value === 'whatsapp';
    $('#champ-wa').hidden = !wa;
    $('#form').whatsapp.required = wa;
    if (wa) $('#form').whatsapp.focus();
  });

  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    const applis = coches(f);
    if (!applis.length) return toast('Choisissez au moins une application.');
    const parWa = f.rappel.value === 'whatsapp';
    if (parWa && f.whatsapp.value.replace(/\D/g, '').length < 9) return toast('Indiquez votre numéro WhatsApp, ou choisissez les rappels par e-mail.');
    const bouton = f.querySelector('button');
    bouton.disabled = true;
    const r = await api('inscription', {
      applis, parrain, prenom: f.prenom.value, email: f.email.value,
      whatsapp: parWa ? f.whatsapp.value : '', consentement: f.accord.checked
    });
    bouton.disabled = false;
    if (!r.ok) return erreur(r);
    localStorage.setItem(CLE, r.token);
    moi = r;
    pageSuivi();
    scrollTo(0, 0);
    toast('Bienvenue dans le club !');
  });
}

function rappelAgenda(a) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Tester ${a.nom} (2 minutes)`,
    details: `Ouvrez l’appli puis pointez ici : ${adresse()}`,
    recur: `RRULE:FREQ=DAILY;COUNT=${CONFIG.joursRequis}`
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function carteTest(t) {
  const a = appli(t.appli);
  let corps;
  if (t.statut === 'inscrit') {
    corps = `<p class="statut attente">⏳ Étape 1/3 : votre adresse va être autorisée sur Google Play. Revenez sur cette page d’ici un jour ou deux.</p>`;
  } else if (t.statut === 'ajoute') {
    corps = `
      <p class="statut">✅ Étape 2/3 : vous êtes autorisé. Faites ceci sur votre téléphone Android, avec la même adresse Gmail :</p>
      <a class="bouton" target="_blank" rel="noopener" href="https://play.google.com/apps/testing/${a.paquet}">1. Accepter l’invitation</a>
      <a class="bouton" target="_blank" rel="noopener" href="https://play.google.com/store/apps/details?id=${a.paquet}">2. Installer l’appli</a>
      <button class="bouton vert" data-action="rejoint">3. C’est installé !</button>`;
  } else {
    const jour = ecart(t.dateRejoint, moi.aujourdhui) + 1;
    const actifs = t.jours.length;
    const fini = jour >= CONFIG.joursRequis;
    const gagne = fini && actifs >= CONFIG.joursActifsCadeau;
    const pointe = t.jours.includes(moi.aujourdhui);
    const cases = Array.from({ length: CONFIG.joursRequis }, (_, i) => {
      const d = new Date(Date.parse(t.dateRejoint) + i * 86400000).toISOString().slice(0, 10);
      return `<i class="${t.jours.includes(d) ? 'ok' : i < jour - 1 ? 'rate' : ''}">${i + 1}</i>`;
    }).join('');
    corps = `
      <p class="statut">${gagne ? '🎉 Bravo, test terminé : vos cadeaux sont débloqués !'
        : fini ? `Les ${CONFIG.joursRequis} jours sont passés. Encore ${CONFIG.joursActifsCadeau - actifs} pointage(s) pour vos cadeaux.`
        : `Étape 3/3 : jour ${jour} sur ${CONFIG.joursRequis}, ${actifs} jour(s) pointé(s).`}
        ${t.cadeau ? ' 🎁 Cadeau remis.' : ''}</p>
      <div class="cases">${cases}</div>
      <button class="bouton vert" data-action="pointage" ${pointe ? 'disabled' : ''}>${pointe ? '✔ Pointé pour aujourd’hui' : 'J’ai utilisé l’appli aujourd’hui'}</button>
      <a class="lien" target="_blank" rel="noopener" href="${rappelAgenda(a)}">⏰ Me le rappeler chaque jour (Google Agenda)</a>`;
  }
  return `
    <section class="carte" data-appli="${a.id}">
      <div class="titre">${logo(a)}<h3>${esc(a.nom)}</h3></div>
      ${compteur(a.id)}
      ${corps}
      <details><summary>Signaler un bug ou donner une idée</summary>
        <form class="avis">
          <select name="type"><option value="bug">🐞 Un bug</option><option value="idee">💡 Une idée</option><option value="avis">💬 Mon avis</option></select>
          <textarea name="message" required maxlength="1500" rows="3" placeholder="Qu’avez-vous remarqué ?"></textarea>
          <button class="bouton">Envoyer</button>
        </form></details>
    </section>`;
}

function pageSuivi() {
  const autres = CONFIG.applis.filter(a => !moi.tests.some(t => t.appli === a.id));
  $('#contenu').innerHTML = `
    <header class="hero petit-hero">
      <h1>Bonjour ${esc(moi.prenom)} 👋</h1>
      <p>Voici le suivi de vos tests.</p>
    </header>
    <div class="alerte">🔑 Gardez votre lien personnel pour revenir ici depuis n’importe quel appareil.
      <button class="bouton clair bord" id="garder">Copier mon lien personnel</button></div>
    <details class="carte aide" ${moi.tests.some(t => t.statut !== 'rejoint') ? 'open' : ''}>
      <summary>🎬 Aide en vidéo : la marche à suivre (3 min, avec le son)</summary>
      <video src="video/mode-emploi.mp4" poster="video/apercu.jpg" controls playsinline preload="none"></video>
    </details>
    ${moi.tests.map(carteTest).join('')}
    ${autres.length ? `<p class="alerte">⭐ L’idéal est de tester les ${CONFIG.applis.length} applis : il vous en reste ${autres.length} à ajouter ci-dessous.</p>
      <details class="carte"><summary>➕ Tester une autre appli</summary>
      <form id="ajout">${choixApplis(autres)}<button class="bouton">Ajouter</button></form></details>` : ''}
    <h2>Vos cadeaux</h2>
    ${cartesCadeaux()}
    <button class="bouton" id="inviter">📣 Inviter un proche à tester</button>
    <p class="centre"><button class="lien" id="supprimer">Supprimer mes données</button></p>`;

  chargerCompteurs();
  afficherCompteurs();

  $('#garder').onclick = () => copier(`${adresse()}#moi=${moi.token}`, 'Lien copié : envoyez-le-vous par message.');
  $('#inviter').onclick = async () => {
    const url = `${adresse()}?p=${moi.id}`;
    const texte = 'Je teste des applis en avant-première, avec des cadeaux à la clé. Tu viens ?';
    if (navigator.share) await navigator.share({ title: 'Club Testeurs', text: texte, url }).catch(() => {});
    else copier(`${texte} ${url}`, 'Message copié.');
  };
  $('#supprimer').onclick = async () => {
    if (!confirm('Effacer définitivement votre inscription et votre suivi ?')) return;
    const r = await api('supprimer', { token: moi.token });
    if (!r.ok) return erreur(r);
    localStorage.removeItem(CLE);
    moi = null;
    pageAccueil();
    toast('Vos données ont été effacées.');
  };

  const envoyer = async (action, donnees, message) => {
    const r = await api(action, { token: moi.token, ...donnees });
    if (!r.ok) return erreur(r);
    moi = r;
    pageSuivi();
    toast(message);
  };
  document.querySelectorAll('[data-action]').forEach(b => b.onclick = () => {
    b.disabled = true;
    envoyer(b.dataset.action, { appli: b.closest('[data-appli]').dataset.appli }, 'C’est noté, merci !');
  });
  document.querySelectorAll('form.avis').forEach(f => f.onsubmit = e => {
    e.preventDefault();
    envoyer('avis', { appli: f.closest('[data-appli]').dataset.appli, type: f.type.value, message: f.message.value }, 'Message envoyé, merci !');
  });
  const ajout = $('#ajout');
  if (ajout) ajout.onsubmit = e => {
    e.preventDefault();
    const applis = coches(ajout);
    if (applis.length) envoyer('choisir', { applis }, 'Ajouté !');
  };
}

async function demarrer() {
  const token = localStorage.getItem(CLE);
  if (!token || !CONFIG.api) return pageAccueil();
  $('#contenu').innerHTML = '<p class="centre">Chargement de votre suivi…</p>';
  const r = await api('moi', { token });
  if (r.ok) {
    moi = r;
    return pageSuivi();
  }
  if (r.erreur === 'inconnu') {
    localStorage.removeItem(CLE);
    return pageAccueil();
  }
  $('#contenu').innerHTML = '<p class="centre">Impossible de charger votre suivi.</p><button class="bouton" onclick="demarrer()">Réessayer</button>';
}

addEventListener('hashchange', () => { if (location.hash.startsWith('#moi=')) location.reload(); });
demarrer();
