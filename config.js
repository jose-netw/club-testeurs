// Seul fichier à modifier : adresse du script Google, applications, cadeaux.
const CONFIG = {
  // Collez ici l'adresse de l'application Web Apps Script (elle finit par /exec)
  api: 'https://script.google.com/macros/s/AKfycbxguhSu-YVDfuzT8eElCcOs4HusXtQY7IHiS-jcEwGE8weZwVWAeyCIBsnprucI1kf8/exec',

  joursRequis: 14,      // durée exigée par Google
  testeursRequis: 12,   // minimum exigé par Google, par application
  joursActifsCadeau: 10, // jours pointés pour débloquer les cadeaux

  cadeaux: [
    { icone: '💎', titre: 'Gratuit à vie', texte: 'Si l’application devient payante un jour, elle reste offerte pour vous.' },
    { icone: '🏅', titre: 'Votre prénom dans les remerciements', texte: 'Avec le titre de « Testeur fondateur », si vous le souhaitez.' },
    { icone: '💡', titre: 'Vos idées en priorité', texte: 'Vous influencez directement les prochaines versions.' }
    // Exemple de cadeau à activer seulement si vous êtes sûr de l'offrir :
    // , { icone: '🎁', titre: 'Tirage au sort', texte: 'Une carte cadeau de 20 € parmi les testeurs allés au bout.' }
  ],

  // paquet = identifiant Android de l'application dans la Play Console
  applis: [
    { id: 'sos-maison', nom: 'SOS Maison', paquet: 'app.sos.maison', icone: 'icons/sos-maison.png', priorite: true,
      resume: 'Dépannage de la maison, même sans internet : pannes guidées, urgences, codes erreur.' },
    { id: 'color-tubes', nom: 'Color Tubes', paquet: 'app.colortube.sort', icone: 'icons/color-tubes.png', priorite: true,
      resume: 'Casse-tête : triez les billes de couleur dans les tubes.' },
    { id: 'sos-main-verte', nom: 'SOS Main Verte', paquet: 'app.sos.mainverte', icone: 'icons/sos-main-verte.png',
      resume: 'Reconnaissez vos plantes en photo et soignez-les.' },
    { id: 'orbite', nom: 'Orbite', paquet: 'fr.monjeu.orbite', icone: 'icons/orbite.png',
      resume: 'Petit jeu d’adresse dans l’espace.' },
    { id: 'abysses', nom: 'Abysses', paquet: 'app.abysses.atlas', emoji: '🐙',
      resume: 'L’atlas des espèces marines, pays par pays.' },
    { id: 'photographe-plus', nom: 'Photographe+', paquet: 'app.photographe.plus', icone: 'icons/photographe-plus.png',
      resume: 'Outils pour photographes et pilotage de l’appareil en Wi-Fi.' },
    { id: 'sos-facture', nom: 'SOS Facture', paquet: 'app.sos.facture', emoji: '🧾',
      resume: 'Suivez les remboursements santé de toute la famille.' }
  ]
};
