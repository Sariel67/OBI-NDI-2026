'use strict';
/* =====================================================================
   Frise du musée : l'ordre des salles, leurs fichiers et ce que Tux
   raconte quand on clique sur lui.
   Chaque page déclare <body data-page="id"> et <html data-root="../">
   (data-root vide pour index.html, à la racine).
   ===================================================================== */
(function () {
  const TIMELINE = [
    {
      id: '2006-myspace', year: 2006, file: 'index.html', title: 'MySpace',
      guide: "On est en 2006, sur MySpace : le réseau social où chacun bricolait sa page perso avec des couleurs, des paillettes et une chanson qui se lance toute seule. Mon profil est un peu goth, j'assume.",
      todo: "Promène-toi sur la page et shoote dans les mots. Pour sortir de l'appli, va en bas à droite (ou clique sur « quitter l'app »).",
    },
    {
      id: '2007-iphone', year: 2007, file: 'pages/2007-iphone.html', title: 'iPhone & Android',
      guide: "2007 : le premier iPhone arrive avec son écran tactile et ses icônes brillantes. Un an plus tard, en 2008, le premier téléphone Android sort avec un clavier coulissant. Tous les deux font tourner un système dérivé d'Unix, et Android utilise mon noyau Linux.",
      todo: "Saute d'icône en icône. Touche E sur une icône pour ouvrir l'appli. Saute vers l'Android et ouvre l'appli Bitcoin pour passer à la suite.",
    },
    {
      id: '2009-bitcoin', year: 2009, file: 'pages/2009-bitcoin.html', title: 'Bitcoin',
      guide: "Fin 2008, un inconnu, Satoshi Nakamoto, publie 9 pages qui décrivent une monnaie sans banque. Le premier bloc est miné le 3 janvier 2009. Ici je te résume le white paper avec mes mots.",
      todo: "Mine un bloc dans la démo (touche E sur la démo), casse la chaîne en modifiant un bloc. L'ascenseur à droite te remonte.",
    },
    {
      id: '2011-minecraft', year: 2011, file: 'pages/2011-minecraft.html', title: 'Minecraft',
      guide: "18 novembre 2011 : Minecraft 1.0 sort officiellement. Un jeu de blocs où l'on creuse et construit ce qu'on veut, devenu le jeu vidéo le plus vendu de l'histoire (plus de 300 millions d'exemplaires). Ici, c'est ma version à moi, sur la banquise.",
      todo: "Q/D pour bouger, Espace pour sauter. Clic gauche maintenu pour creuser, clic droit pour poser, 1 à 6 pour choisir un bloc. Creuse jusqu'à la carte électronique tout au fond !",
    },
    {
      id: '2012-raspberry-pi', year: 2012, file: 'pages/2012-raspberry-pi.html', title: 'Raspberry Pi',
      guide: "29 février 2012 : le Raspberry Pi est lancé. Un ordinateur complet de la taille d'une carte de crédit, vendu 35 $, pour apprendre la programmation. Il tourne sous Linux (donc avec moi), et il avait même sa propre édition gratuite de Minecraft en 2013.",
      todo: "Clique sur les composants pour savoir à quoi ils servent. Lance les commandes du terminal : allume la LED, puis branche le module GPS…",
    },
    {
      id: '2016-pokemon-go', year: 2016, file: 'pages/2016-pokemon-go.html', title: 'Pokémon GO',
      guide: "Juillet 2016 : Pokémon GO sort et des millions de gens se mettent à marcher dans la rue, le téléphone à la main. C'est la première fois que la réalité augmentée devient grand public. Aujourd'hui, la créature sauvage… c'est moi.",
      todo: "Touche-moi sur la carte, puis lance la balle en la faisant glisser vers le haut pour m'attraper.",
    },
    {
      id: '2017-wannacry', year: 2017, file: 'pages/2017-wannacry.html', title: 'WannaCry',
      guide: "12 mai 2017 : le rançongiciel WannaCry chiffre les fichiers de plus de 200 000 ordinateurs dans 150 pays et réclame une rançon en bitcoins. Des hôpitaux et des usines sont paralysés.",
      todo: "Ne panique pas, j'arrive. Clique ensuite sur mes bulles pour la suite de l'histoire.",
    },
    {
      id: '2018-rgpd', year: 2018, file: 'pages/2018-rgpd.html', title: 'RGPD',
      guide: "25 mai 2018 : le Règlement général sur la protection des données (RGPD) s'applique dans toute l'Union européenne. Tes données t'appartiennent : tu peux y accéder, les corriger, les faire effacer… et refuser les cookies.",
      todo: "Essaie de refuser les cookies (bon courage). Ensuite, saute sur les fiches pour découvrir tes droits.",
    },
    {
      id: '2019-5g', year: 2019, file: 'pages/2019-5g.html', title: '5G',
      guide: "3 avril 2019 : la Corée du Sud ouvre le premier réseau 5G commercial. En France, il arrive fin 2020. Pas besoin d'en dire plus, ça va très vite.",
      todo: "Appuie sur GO.",
    },
    {
      id: '2020-confinement', year: 2020, file: 'pages/2020-confinement.html', title: 'Confinement & visio',
      guide: "16 mars 2020 : le président annonce le confinement et répète « Nous sommes en guerre ». Le lendemain, la France reste chez elle et l'école se fait en visioconférence. Tout le monde découvre le bouton « couper le micro ».",
      todo: "Décroche l'appel, puis suis le cours : réagis vite à ce que demande le prof. Dans ta vignette, Q/D pour bouger et E au bureau pour travailler.",
    },
    {
      id: '2022-chatgpt', year: 2022, file: 'pages/2022-chatgpt.html', title: 'ChatGPT',
      guide: "30 novembre 2022 : ChatGPT est mis en ligne et passe le million d'utilisateurs en 5 jours. Pour la première fois, n'importe qui peut discuter avec une IA qui écrit comme un humain. Du coup, qui est humain ?",
      todo: "Discute avec le chatbot, puis prouve que tu n'es pas une IA.",
    },
    {
      id: '2024-ai-act', year: 2024, file: 'pages/2024-ai-act.html', title: 'Règlement européen sur l\'IA',
      guide: "1er août 2024 : le règlement européen sur l'intelligence artificielle (AI Act) entre en vigueur. C'est la première loi au monde qui classe les IA selon leur niveau de risque.",
      todo: "Range chaque IA dans le bon étage de la pyramide des risques, puis vérifie.",
    },
    {
      id: '2028-fusion', year: 2028, file: 'pages/2028-fusion.html', title: 'La grande fusion', fiction: true,
      guide: "À partir d'ici, c'est de la fiction. En 2028, dans notre scénario, Anthropic et OpenAI fusionnent et signent un partenariat avec le gouvernement américain. Ils finissent par gérer à peu près tout.",
      todo: "Signe l'accord et regarde la carte du monde se remplir.",
    },
    {
      id: '2031-humanity', year: 2031, file: 'pages/2031-humanity.html', title: 'Humanity 2.0', fiction: true,
      guide: "2031 (fiction) : les métiers de bureau ont été remplacés par des IA. Bienvenue dans Humanity 2.0. Il reste quelques métiers… dont le mien : mascotte à plein temps.",
      todo: "Postule à un emploi. Spoiler : c'est compliqué.",
    },
    {
      id: '2037-presidents', year: 2037, file: 'pages/2037-presidents.html', title: 'Présidents symboliques', fiction: true,
      guide: "2037 (fiction) : les vraies décisions sont prises par des IA. Les présidents humains sont devenus des symboles : ils coupent des rubans et serrent des mains.",
      todo: "Fais la journée du président : seuls certains boutons marchent encore.",
    },
    {
      id: '2041-datacenters', year: 2041, file: 'pages/2041-datacenters.html', title: 'La fin des datacenters', fiction: true,
      guide: "2041 (fiction) : on n'a pas tenu les objectifs climatiques. Les canicules font fondre les datacenters et les IA s'éteignent une à une.",
      todo: "Clique sur les serveurs qui chauffent pour les refroidir. Tiens le plus longtemps possible…",
    },
    {
      id: '2046-antarctique', year: 2046, file: 'pages/2046-antarctique.html', title: 'Le désert', fiction: true,
      guide: "2046 (fiction) : je me réveille dans ce qui ressemble à un désert. Mais où suis-je ?",
      todo: "Active la localisation.",
    },
  ];

  const root = document.documentElement.dataset.root || '';
  const currentId = () => document.body?.dataset.page || document.documentElement.dataset.page;
  const indexOf = id => TIMELINE.findIndex(e => e.id === id);

  window.Museum = {
    TIMELINE,
    root,
    url: id => root + TIMELINE[indexOf(id)].file,
    asset: path => root + 'assets/' + path,
    current() { return TIMELINE[indexOf(currentId())]; },
    next() { const i = indexOf(currentId()); return TIMELINE[i + 1] || null; },
    prev() { const i = indexOf(currentId()); return i > 0 ? TIMELINE[i - 1] : null; },
    /** passe d'une salle à l'autre avec une transition (voir transitions.js) */
    go(id, type, opts) {
      const target = typeof id === 'string' && id.includes('.html') ? id : this.url(id);
      if (window.Transition) Transition.go(target, type || 'iris', opts);
      else location.href = target;
    },
    goNext(type, opts) { const n = this.next(); if (n) this.go(n.id, type, opts); },
  };
})();
