import type { VoteQuestion } from "./types";

// Packs thématiques pour « Tu préfères » et « Qui de nous », ajoutés aux
// fonds historiques (questions.ts, whoOfUs.ts). Mêmes règles : chaque
// dilemme doit être vraiment dur à départager ; pool normal jamais sexuel ;
// pool 18+ cru mais on rit des situations, jamais d'un groupe de gens, et
// rien autour du non-consentement.
//
// Chaque pack a son préfixe d'id : on AJOUTE en fin de pack, on ne
// réordonne jamais (les ids servent à éviter les répétitions d'une soirée
// à l'autre).

type Pairs = [string, string][];

const tpPack = (prefix: string, pairs: Pairs): VoteQuestion[] =>
  pairs.map(([promptA, promptB], i) => ({ id: `${prefix}-${String(i + 1).padStart(3, "0")}`, promptA, promptB }));

const quiPack = (prefix: string, lines: string[]) =>
  lines.map((p, i) => ({ id: `${prefix}-${String(i + 1).padStart(3, "0")}`, prompt: `Qui de nous ${p} ?` }));

// =========================================================================
// « Tu préfères » — pool normal
// =========================================================================

export const VOTE_PACKS: VoteQuestion[] = [
  // ---- Bouffe ----
  ...tpPack("tpbou", [
    ["Ne plus jamais manger de fromage", "Ne plus jamais manger de chocolat"],
    ["Manger uniquement froid toute ta vie", "Manger uniquement mixé toute ta vie"],
    ["Que tous tes plats aient un léger goût de dentifrice", "Que toutes tes boissons soient tièdes"],
    ["Ne manger que des pâtes pendant un an", "Ne manger que du riz pendant un an"],
    ["Renoncer aux frites", "Renoncer au pain"],
    ["Un kebab à 3 h du mat tous les soirs gratuitement", "Un restaurant étoilé une fois par an"],
    ["Que ton plat préféré te rende malade une fois sur dix", "Ne plus jamais pouvoir le manger"],
    ["Cuisiner pour 20 personnes chaque dimanche", "Faire la vaisselle de 20 personnes chaque dimanche"],
    ["Ne boire que de l'eau gazeuse", "Ne boire que de l'eau du robinet tiède"],
    ["Manger un insecte grillé devant tout le monde", "Boire un verre de jus de cornichon cul sec"],
    ["Perdre le goût du sucré", "Perdre le goût du salé"],
    ["Avoir un frigo toujours plein mais toujours les mêmes aliments", "Un frigo surprise rempli au hasard chaque semaine"],
    ["Que ta raclette n'ait jamais assez de fromage", "Que ta fondue n'ait jamais assez de pain"],
    ["Manger tes céréales avec de l'eau", "Manger tes pâtes sans sel ni sauce"],
    ["Ne plus jamais commander à livrer", "Ne plus jamais aller au restaurant"],
    ["Un café qui a toujours le goût de thé", "Un thé qui a toujours le goût de café"],
    ["Ne plus pouvoir manger qu'avec des baguettes", "Ne plus pouvoir manger qu'avec une cuillère"],
    ["Que chaque repas de famille dure 5 heures", "Que chaque repas de famille soit un plateau-télé en silence"],
    ["Ne plus jamais manger de dessert", "Ne plus jamais prendre d'apéro"],
    ["Une pizza sans fromage", "Un burger sans steak"],
  ]),

  // ---- Boulot & études ----
  ...tpPack("tpjob", [
    ["Un job payé le double mais avec ton ex comme collègue", "Ton salaire actuel avec des collègues adorables"],
    ["Travailler 4 jours de 10 heures", "Travailler 6 jours de 6 heures"],
    ["Être en visio toute ta vie avec la caméra allumée", "Être en open space toute ta vie à côté de l'imprimante"],
    ["Que ton chef te tutoie et t'appelle « mon grand »", "Que ton chef te vouvoie et t'appelle par ton nom de famille"],
    ["Repasser ton bac demain", "Repasser ton permis demain"],
    ["Faire une présentation en sous-vêtements devant ton équipe", "Faire une présentation en chantant devant toute la boîte"],
    ["Avoir un collègue qui mange des sardines au bureau tous les jours", "Avoir un collègue qui siffle toute la journée"],
    ["Ne jamais avoir de vacances mais finir à 15 h", "Avoir 3 mois de vacances mais finir à 21 h"],
    ["Un boulot passionnant mal payé", "Un boulot ennuyeux très bien payé"],
    ["Que toutes tes réunions durent 3 heures", "Recevoir 300 mails par jour"],
    ["Que ton patron soit ton père ou ta mère", "Que ton patron soit ton petit frère ou ta petite sœur"],
    ["Faire du télétravail depuis une île sans réseau stable", "Faire 2 heures de transport par jour vers un bureau génial"],
    ["Que ton CV soit lu à voix haute par ta grand-mère en entretien", "Que ton historique LinkedIn soit projeté au pot de départ"],
    ["Être le/la meilleur(e) de ta boîte mais détesté(e)", "Être le/la moins bon(ne) mais adoré(e) de tous"],
    ["Refaire toute ta scolarité depuis le CP", "Faire 10 ans de plus dans ton job actuel sans augmentation"],
    ["Que ta prof de collège soit ta nouvelle collègue", "Que ton/ta pire ennemi(e) du lycée devienne ton/ta boss"],
    ["Avoir un badge qui sonne chaque fois que tu vas aux toilettes", "Avoir ton temps de pause affiché sur un écran à l'accueil"],
    ["Démissionner en direct au micro de la cantine", "Te faire virer par un mail envoyé à toute l'entreprise"],
    ["Que chaque séminaire d'entreprise finisse en karaoké", "Que chaque séminaire finisse en atelier escalade"],
    ["Que ton salaire soit affiché sur ton front", "Que ton nombre d'heures réellement travaillées soit affiché sur ton front"],
  ]),

  // ---- Vacances & voyages ----
  ...tpPack("tpvac", [
    ["Partir en vacances avec tes parents tous les ans", "Ne plus partir en vacances du tout"],
    ["Un road trip de 3 semaines dans une voiture sans clim", "Un vol de 15 heures au milieu d'une rangée de 5"],
    ["Camper sous la pluie une semaine", "Passer une semaine dans un hôtel 5 étoiles sans fenêtre"],
    ["Ne plus jamais voir la mer", "Ne plus jamais voir la montagne"],
    ["Perdre ta valise à l'aller", "Perdre ton passeport au retour"],
    ["Partir en vacances avec ton ex et son nouveau/sa nouvelle", "Partir en vacances avec ton/ta boss"],
    ["Visiter tous les pays du monde mais seulement 1 jour chacun", "Vivre 10 ans dans un seul pays de ton choix"],
    ["Que l'avion soit toujours en retard de 4 heures", "Que l'avion parte toujours 1 heure plus tôt sans prévenir"],
    ["Des vacances au ski sans neige", "Des vacances à la plage sous la pluie"],
    ["Voyager uniquement en bus de nuit", "Voyager uniquement en stop"],
    ["Que ta location Airbnb soit hantée", "Que ta location Airbnb ait des cafards"],
    ["Un coup de soleil géant le premier jour", "Une turista le dernier jour"],
    ["Partir à 15 dans une seule maison avec une salle de bain", "Partir à 2 avec quelqu'un qui ronfle"],
    ["Toujours avoir le mal de mer", "Toujours avoir le mal de l'air"],
    ["Des vacances 100 % planifiées à la minute", "Des vacances sans aucun plan, même pas le logement"],
    ["Partir en croisière avec 3 000 retraités", "Partir en colonie de vacances avec 50 ados"],
    ["Ne jamais pouvoir prendre l'avion", "Ne jamais pouvoir prendre le train"],
    ["Revenir de vacances plus fatigué(e) qu'avant", "Ne jamais partir mais être reposé(e)"],
  ]),

  // ---- Pouvoirs & absurde ----
  ...tpPack("tpabs", [
    ["Pouvoir voler mais seulement à 10 km/h", "Pouvoir te téléporter mais seulement à 100 mètres"],
    ["Lire dans les pensées sans pouvoir l'arrêter", "Être invisible sans pouvoir redevenir visible à volonté"],
    ["Parler toutes les langues du monde", "Jouer de tous les instruments du monde"],
    ["Avoir des mains à la place des pieds", "Avoir des pieds à la place des mains"],
    ["Pouvoir arrêter le temps mais vieillir pendant la pause", "Pouvoir revenir 10 secondes en arrière une fois par jour"],
    ["Être un géant de 3 mètres", "Être minuscule, 30 centimètres"],
    ["Avoir une queue de chat", "Avoir des oreilles de chien"],
    ["Que chaque mensonge fasse pousser ton nez", "Que chaque mensonge te fasse roter"],
    ["Que tes larmes soient du sirop de grenadine", "Que ta transpiration sente la frite"],
    ["Avoir un bouton « pause » sur les gens", "Avoir un bouton « muet » sur les gens"],
    ["Vivre 500 ans mais seul(e)", "Vivre 50 ans entouré(e) des gens que tu aimes"],
    ["Pouvoir parler aux plantes", "Pouvoir parler aux machines"],
    ["Avoir un dinosaure de compagnie de la taille d'un chien", "Avoir un chien de la taille d'un dinosaure"],
    ["Connaître la date de ta mort", "Connaître la cause de ta mort"],
    ["Revivre la même journée géniale pour toujours", "Vivre chaque jour une journée totalement aléatoire"],
    ["Être la personne la plus drôle du monde", "Être la personne la plus intelligente du monde"],
    ["Ne plus jamais avoir froid", "Ne plus jamais avoir chaud"],
    ["Pouvoir respirer sous l'eau", "Pouvoir voir dans le noir"],
    ["Que ta vie ait une bande-son que tout le monde entend", "Que ta vie ait un narrateur que toi seul(e) entends"],
    ["Être téléporté(e) dans le passé sans retour", "Être téléporté(e) 300 ans dans le futur sans retour"],
  ]),

  // ---- Soirée & potes ----
  ...tpPack("tpsoi", [
    ["Organiser toutes les soirées de ton groupe à vie", "Ne plus jamais être invité(e) nulle part"],
    ["Que tes potes votent pour ta tenue tous les samedis", "Que ta mère choisisse ta tenue tous les samedis"],
    ["Une soirée parfaite dont tu ne te souviens de rien", "Une soirée nulle dont tu te souviens de tout"],
    ["Toujours être le/la premier(e) à arriver en soirée", "Toujours être le/la dernier(e) à partir"],
    ["Être le/la Sam à vie", "Avoir la gueule de bois après un seul verre à vie"],
    ["Perdre ton téléphone en soirée", "Perdre tes clés en soirée"],
    ["Que tes potes aient accès à ta galerie photo pendant 10 minutes", "Qu'ils aient accès à tes messages pendant 2 minutes"],
    ["Danser seul(e) sur la piste pendant toute une chanson", "Chanter seul(e) au micro pendant toute une chanson"],
    ["Que la playlist de la soirée soit faite par ton oncle", "Que la playlist soit faite par ton petit cousin de 12 ans"],
    ["Que ton meilleur pote déménage à l'autre bout du monde", "Que ton meilleur pote sorte avec ton ex"],
    ["Avoir un groupe de 20 potes superficiels", "Avoir 2 vrais potes"],
    ["Jouer à un jeu de société avec un mauvais perdant", "Jouer avec quelqu'un qui triche ouvertement"],
    ["Qu'on te raconte ta soirée de la veille en vidéo", "Qu'on te la raconte en exagérant tout"],
    ["Recevoir 30 personnes chez toi à l'improviste", "Être à une soirée où tu ne connais personne"],
    ["Que ton anniversaire soit oublié par tout le monde", "Qu'on te fasse une fête surprise avec tous tes ex invités"],
    ["Toujours devoir payer l'addition pour tout le groupe", "Toujours devoir faire le compte de qui doit quoi"],
    ["Un ami qui raconte la fin des films", "Un ami qui parle pendant tout le film"],
    ["Que chaque soirée finisse à 23 h pile", "Que chaque soirée finisse à 7 h du matin, obligatoire"],
    ["Que ta pire photo de soirée soit ta photo de profil un mois", "Que ta pire vidéo de soirée tourne dans le groupe famille"],
    ["Avoir le hoquet toute la soirée", "Avoir un fou rire incontrôlable à chaque silence"],
  ]),

  // ---- Amour & dates (version sage) ----
  ...tpPack("tplov", [
    ["Un premier date au restaurant avec un silence gênant", "Un premier date au bowling où tu perds lamentablement"],
    ["Que ton/ta partenaire lise ton journal intime", "Que ton/ta partenaire voie ton historique de recherche"],
    ["Te faire déclarer ta flamme sur l'écran géant d'un stade", "Te faire déclarer ta flamme par vocal de 12 minutes"],
    ["Un/une partenaire qui chante faux en permanence", "Un/une partenaire qui fait des jeux de mots toute la journée"],
    ["Que tes parents adorent ton/ta partenaire plus que toi", "Que tes parents le/la détestent"],
    ["Rencontrer l'amour de ta vie sur une appli", "Le/la rencontrer dans une file d'attente à la préfecture"],
    ["Que ton/ta partenaire soit jaloux(se) de ton chat", "Que ton/ta partenaire soit jaloux(se) de ton meilleur pote"],
    ["Recevoir des fleurs fanées chaque semaine", "Ne jamais recevoir de cadeau mais un poème par an"],
    ["Connaître le futur de ton couple", "Découvrir au fur et à mesure"],
    ["Que ton ex t'envoie un message à chaque anniversaire", "Que ton ex t'ignore totalement s'il/elle te croise"],
    ["Un mariage de 300 personnes", "Un mariage à 2 sur une plage"],
    ["Que ton/ta partenaire ronfle comme un ours", "Qu'il/elle te pique toute la couette"],
    ["Dire « je t'aime » en premier et ne pas l'entendre en retour", "Ne jamais le dire en premier"],
    ["Un couple fusionnel qui fait tout ensemble", "Un couple très indépendant qui se voit le week-end"],
    ["Que tes potes choisissent ton prochain date", "Que ta grand-mère choisisse ton prochain date"],
    ["Te faire larguer le jour de ton anniversaire", "Te faire larguer le 24 décembre"],
    ["Un/une partenaire qui ne rit jamais à tes blagues", "Un/une partenaire qui rit à toutes tes blagues, même les nulles"],
    ["Que ton/ta partenaire ait 30 ans de plus que toi", "Qu'il/elle n'ait aucune passion commune avec toi"],
  ]),

  // ---- Tech & réseaux ----
  ...tpPack("tptec", [
    ["Ne plus jamais avoir de réseaux sociaux", "Ne plus jamais avoir de séries ni de films"],
    ["Que ton téléphone soit toujours à 1 % mais ne s'éteigne jamais", "Qu'il soit à 100 % mais s'éteigne au hasard une fois par jour"],
    ["Avoir internet mais seulement en 2G", "Avoir la fibre mais seulement 1 heure par jour"],
    ["Que toutes tes photos soient automatiquement floues", "Que toutes tes photos aient un filtre chien"],
    ["Que tes stories soient vues uniquement par ta famille", "Qu'elles soient vues uniquement par tes ex"],
    ["Perdre toutes tes photos", "Perdre tous tes contacts"],
    ["Ne plus pouvoir utiliser que des emojis pour écrire", "Ne plus pouvoir écrire qu'en majuscules"],
    ["Que ton correcteur automatique soit possédé par un démon", "Que ton clavier ait toujours une lettre en moins au hasard"],
    ["Revenir à un téléphone à clapet pour un an", "Vivre sans aucun écran pendant un mois"],
    ["Devenir influenceur(se) bouffe que personne ne suit", "Être super connu(e) pour une vidéo de toi qui pleure"],
    ["Que ton assistant vocal se moque de toi", "Que ton GPS te fasse des remarques passives-agressives"],
    ["Que tout le monde voie le temps que tu passes sur chaque appli", "Que tout le monde voie tes 10 dernières recherches"],
    ["Ne plus jamais pouvoir passer d'appel", "Ne plus jamais pouvoir envoyer de message écrit"],
    ["Que ta mère soit ta seule abonnée", "Avoir un million d'abonnés qui ne te likent jamais"],
    ["Que chaque photo de toi soit prise en contre-plongée", "Que chaque photo de toi soit prise avec les yeux fermés"],
    ["Un ordinateur ultra lent pour toujours", "Un téléphone à l'écran fissuré pour toujours"],
  ]),

  // ---- Famille & coloc ----
  ...tpPack("tpfam", [
    ["Vivre avec tes parents jusqu'à 40 ans", "Vivre avec 6 colocs jusqu'à 40 ans"],
    ["Un coloc qui fait la fête tous les soirs", "Un coloc qui ne sort jamais de sa chambre et parle tout seul"],
    ["Que ta famille débarque chez toi sans prévenir tous les dimanches", "Ne voir ta famille qu'une fois tous les 5 ans"],
    ["Avoir 10 enfants", "Ne jamais avoir d'enfant"],
    ["Que tes enfants soient exactement comme toi", "Qu'ils soient ton opposé total"],
    ["Un coloc qui mange ta bouffe", "Un coloc qui emprunte tes fringues sans demander"],
    ["Être enfant unique", "Avoir 7 frères et sœurs"],
    ["Que ton père s'inscrive sur TikTok", "Que ta mère s'inscrive sur Tinder"],
    ["Partager ta chambre avec ton frère ou ta sœur à vie", "Partager ta salle de bain avec tes voisins à vie"],
    ["Que ta belle-mère vive chez toi un an", "Vivre un an chez ta belle-mère"],
    ["Organiser le repas de Noël de toute la famille", "Ne jamais être invité(e) au repas de Noël"],
    ["Que ta famille lise tes messages de groupe entre potes", "Que tes potes lisent le groupe WhatsApp de ta famille"],
    ["Un coloc qui laisse ses cheveux dans la douche", "Un coloc qui ne tire jamais la chasse"],
    ["Que ton chat puisse parler mais seulement pour te critiquer", "Que ton chien puisse parler mais seulement pour réclamer à manger"],
    ["Hériter d'une maison hantée", "Hériter d'une dette de 10 000 €"],
    ["Te faire couper les cheveux par ta mère jusqu'à 30 ans", "Te faire choisir tes vêtements par ton père jusqu'à 30 ans"],
  ]),
];

// =========================================================================
// « Tu préfères » — pool 18+
// =========================================================================

export const VOTE_PACKS_ADULT: VoteQuestion[] = [
  // ---- Applis & dates ----
  ...tpPack("tpxapp", [
    ["Un match canon qui n'écrit que « slt » et « mdr »", "Un match moyen qui écrit comme Victor Hugo"],
    ["Que ta bio Tinder soit écrite par ta mère", "Que tes photos Tinder soient choisies par ton ex"],
    ["Un date qui arrive avec 1 heure de retard", "Un date qui arrive avec sa mère"],
    ["Que ton date te montre ses nudes dès le premier verre", "Que ton date te montre 200 photos de son chat"],
    ["Pécho au premier date mais ne plus jamais le/la revoir", "Attendre le dixième date et vivre une belle histoire"],
    ["Que ton match soit ton/ta cousin(e) éloigné(e)", "Que ton match soit ton/ta prof de lycée"],
    ["Un date qui embrasse super mal mais est génial au lit", "Un date qui embrasse divinement mais est nul au lit"],
    ["Raconter tes fantasmes au premier date", "Que ton date te raconte les siens en détail au premier verre"],
    ["Un date au restaurant où il/elle parle de son ex pendant 2 heures", "Un date où il/elle te demande ton body count au bout de 5 minutes"],
    ["Ne pouvoir draguer qu'en vocal", "Ne pouvoir draguer qu'en lettres manuscrites"],
    ["Un plan d'un soir qui te demande une note sur 10 après", "Un plan d'un soir qui te remercie en te serrant la main"],
    ["Que ton crush voie ta story bourrée de 4 h du mat", "Que ton crush voie ton tout premier selfie torse nu"],
    ["Un premier baiser avec appareil dentaire", "Un premier baiser juste après un plat à l'ail"],
    ["Coucher au premier date et découvrir qu'il/elle est ton/ta futur(e) collègue", "Découvrir qu'il/elle est le/la nouveau/nouvelle partenaire de ton ex"],
  ]),

  // ---- Au lit ----
  ...tpPack("tpxlit", [
    ["Faire l'amour uniquement le matin à jeun", "Faire l'amour uniquement après un repas de Noël"],
    ["Un/une partenaire qui parle trop pendant l'acte", "Un/une partenaire qui ne dit absolument rien, même après"],
    ["Un lit qui grince à chaque mouvement", "Un voisin qui tape au mur à chaque mouvement"],
    ["Faire l'amour dans une chambre à 35 °C", "Faire l'amour dans une chambre à 10 °C"],
    ["Que l'acte dure 3 heures à chaque fois", "Qu'il dure 3 minutes à chaque fois"],
    ["Que ton/ta partenaire t'appelle « mon gros loup » au lit", "Qu'il/elle t'appelle par ton prénom et ton nom de famille au lit"],
    ["Une seule fois par mois mais inoubliable", "Trois fois par jour mais en mode automatique"],
    ["Une musique romantique à fond pendant l'acte", "Le bruit d'un match de foot à la télé pendant l'acte"],
    ["Que ton/ta partenaire veuille toujours la lumière allumée", "Qu'il/elle veuille toujours être dans le noir complet"],
    ["Avoir une crampe au mollet au moment clé", "Éternuer au moment clé"],
    ["Que ton/ta partenaire ait des pieds glacés toute l'année", "Qu'il/elle transpire comme au hammam toute l'année"],
    ["Un sextoy qui se déclenche en pleine réunion dans ton sac", "Un sextoy qui se déclenche dans ta valise à l'aéroport"],
    ["Ne plus pouvoir faire l'amour que sur le canapé", "Ne plus pouvoir faire l'amour que sous la douche"],
    ["Un/une partenaire très doué(e) mais qui regarde son téléphone juste après", "Un/une partenaire moyen(ne) mais qui fait des câlins pendant une heure"],
  ]),

  // ---- Ex & moments gênants ----
  ...tpPack("tpxgen", [
    ["Que ton ex raconte ta pire perf au lit à ton mariage", "Que ton ex lise tes sextos à ton mariage"],
    ["Que tes parents trouvent ton sextoy", "Que tes enfants trouvent ton sextoy dans 20 ans"],
    ["Te faire surprendre en plein câlin par ton coloc", "Te faire surprendre par la femme de ménage de l'hôtel"],
    ["Recoucher avec ton premier amour", "Recoucher avec ton pire ex"],
    ["Que tes potes trouvent ta playlist « ambiance chambre »", "Qu'ils trouvent ton dossier caché de photos"],
    ["Que ton/ta boss trouve ton profil Tinder", "Que tes parents trouvent ton profil Tinder"],
    ["Envoyer « t'es réveillé(e) ? » à ton ex et qu'il/elle réponde sur le groupe de potes", "Recevoir ce message de ton ex devant ton/ta partenaire"],
    ["Que ton historique de navigation privée soit lu au repas de famille", "Que tes vocaux coquins soient diffusés à la radio locale"],
    ["Coucher avec l'ex de ton/ta meilleur(e) pote", "Que ton/ta meilleur(e) pote couche avec ton ex"],
    ["Que ta mère te fasse un cours sur la contraception devant ton/ta partenaire", "Que ton père te fasse des clins d'œil toute la soirée"],
    ["Te tromper de prénom au lit", "Te tromper de prénom pendant ta demande en mariage"],
    ["Que ton ex soit devenu(e) canon et célèbre", "Que ton ex soit devenu(e) ton/ta voisin(e) de palier"],
    ["Que ton/ta partenaire découvre ton fantasme le plus bizarre", "Découvrir le sien et qu'il soit pire"],
    ["Être pris(e) en flag dans une cabine d'essayage", "Être pris(e) en flag dans les toilettes d'un mariage"],
    ["Que tes ex aient un groupe Facebook pour te noter", "Que ta note moyenne au lit s'affiche sur ton profil LinkedIn"],
  ]),
];

// =========================================================================
// « Qui de nous » — pool normal
// =========================================================================

export const WHO_PACKS = [
  // ---- Soirée ----
  ...quiPack("quisoi", [
    "finit toujours par parler politique à 2 h du mat",
    "danse le plus mal sans s'en rendre compte",
    "s'endort dans la baignoire en soirée",
    "revient de la soirée avec un objet volé (cône, panneau, chaise)",
    "se fait le plus de nouveaux potes en une soirée",
    "monopolise l'enceinte pour passer ses sons",
    "devient le/la DJ dont personne n'a voulu",
    "pleure en écoutant une chanson de Céline Dion à 4 h",
    "déclare son amour à tout le monde après le troisième verre",
    "propose « un dernier verre » et en fait douze",
    "oublie où il/elle a garé sa voiture le lendemain",
    "se fait passer pour un(e) professionnel(le) de la danse",
    "finit au McDo en tenue de soirée",
    "dit « je rentre » et reste encore 3 heures",
    "lance les jeux à boire même quand personne n'en veut",
    "a le pire rire de la soirée",
    "finit pieds nus avec ses chaussures à la main",
    "fait une story de chaque verre",
    "lâche la phrase « c'est ma tournée » et part aux toilettes",
    "se réveille avec un tatouage qu'il/elle ne reconnaît pas",
    "perd systématiquement sa carte bancaire en soirée",
    "se dispute avec le GPS en rentrant",
    "met une heure à se préparer pour une soirée canapé",
    "raconte la même anecdote à chaque soirée",
  ]),

  // ---- Boulot & école ----
  ...quiPack("quijob", [
    "se ferait virer en premier pour avoir dormi au boulot",
    "a déjà répondu « bonne journée » à un mail de licenciement",
    "fait semblant de travailler le mieux",
    "envoie des mails à 23 h pour paraître motivé(e)",
    "a déjà oublié de couper son micro en visio",
    "deviendrait le/la patron(ne) le/la plus tyrannique",
    "a déjà triché à un examen et s'est fait choper",
    "arrive en retard à chaque réunion avec un café",
    "pique les stylos de tout le bureau",
    "deviendra millionnaire avec une idée absurde",
    "a déjà fait une sieste en pleine réunion",
    "se plaint de son boulot mais ne démissionnera jamais",
    "a déjà envoyé un message sur son chef… à son chef",
    "a menti sur son niveau d'anglais en entretien",
    "fait le plus de pauses café par jour",
    "a le fond d'écran le plus gênant sur son ordi de boulot",
    "a déjà mangé le yaourt d'un collègue dans le frigo",
    "connaît tous les potins de sa boîte",
    "se ferait le mieux à la vie de télétravail en pyjama",
    "finira à la tête d'une multinationale",
  ]),

  // ---- Vie quotidienne ----
  ...quiPack("quivie", [
    "laisse le plus de vaisselle sale dans l'évier",
    "a le plus d'onglets ouverts sur son téléphone",
    "parle à ses plantes tous les matins",
    "a déjà mis du sel à la place du sucre dans son café",
    "oublie l'anniversaire de sa propre mère",
    "a 400 notifications non lues en permanence",
    "met trois réveils et les ignore tous",
    "a déjà été bloqué(e) dans les toilettes d'un restaurant",
    "porte la même tenue trois jours de suite",
    "a déjà fait la queue au mauvais guichet pendant une heure",
    "ne sait toujours pas faire cuire des pâtes correctement",
    "a la voiture la plus sale",
    "chante faux à tue-tête dans la voiture",
    "a déjà salué quelqu'un qui saluait la personne derrière",
    "garde des sacs plastiques dans un sac plastique",
    "a déjà appelé son/sa prof « maman » ou « papa »",
    "range ses courses en mode Tetris obsessionnel",
    "parle le plus fort au téléphone dans les transports",
    "a déjà mis un vêtement à l'envers toute une journée",
    "trouve toujours une excuse pour ne pas aller au sport",
    "a déjà pleuré devant une pub",
    "dit « j'arrive dans 5 minutes » en sortant de la douche",
    "a le plus de mots de passe identiques",
    "se perd dans un centre commercial",
  ]),

  // ---- Voyages ----
  ...quiPack("quivoy", [
    "rate le plus souvent son train",
    "fait sa valise 10 minutes avant de partir",
    "ramène le souvenir le plus moche de ses vacances",
    "prend 500 photos du même coucher de soleil",
    "se ferait arnaquer en premier par un vendeur de rue",
    "parle français plus fort à l'étranger pour se faire comprendre",
    "finit par se faire adopter par une famille locale",
    "goûterait n'importe quel plat bizarre en voyage",
    "oublie son passeport le jour du départ",
    "prend un coup de soleil dès le premier jour",
    "a le plus peur en avion",
    "planifie les vacances au quart d'heure près",
    "se perd même avec un GPS",
    "ramène la plus grosse valise pour un week-end",
    "partirait vivre à l'étranger sur un coup de tête",
    "dort pendant toutes les visites culturelles",
  ]),

  // ---- Amour (version sage) ----
  ...quiPack("quilov", [
    "tombe amoureux(se) en premier d'un(e) inconnu(e) dans le métro",
    "envoie le plus de cœurs dans ses messages",
    "a écrit le plus de lettres d'amour jamais envoyées",
    "se marie en premier",
    "a déjà oublié un anniversaire de couple",
    "prépare la demande en mariage la plus kitsch",
    "fait encore des crises de jalousie pour un like",
    "stalke son crush depuis des mois sans oser lui parler",
    "a déjà pleuré à un mariage d'inconnus",
    "a le pire goût en matière d'ex",
    "a déjà rompu par message vocal",
    "reste ami(e) avec tous ses ex",
    "croit encore au coup de foudre",
    "a déjà fait une déclaration en public",
  ]),

  // ---- Tech & réseaux ----
  ...quiPack("quitec", [
    "a le plus de captures d'écran de conversations",
    "répond aux messages trois jours après",
    "met « vu » et ne répond jamais",
    "a déjà posté une story destinée à son ex",
    "passe le plus de temps sur TikTok avant de dormir",
    "a déjà envoyé un message au mauvais groupe WhatsApp",
    "a le plus de photos de nourriture dans sa galerie",
    "lit les commentaires sous chaque vidéo",
    "a l'écran de téléphone le plus fissuré",
    "commente les posts de sa famille avec des emojis bizarres",
    "a déjà acheté un truc inutile vu sur une pub Instagram",
    "garde encore son premier compte MSN en mémoire",
    "se dispute avec des inconnus dans les commentaires",
    "ne sait toujours pas comment faire une capture d'écran",
  ]),

  // ---- Destins ----
  ...quiPack("quifut", [
    "finira dans une téléréalité",
    "vivra dans une ferme avec 30 chèvres",
    "aura le plus d'enfants",
    "écrira un jour son autobiographie",
    "finira par habiter à côté de chez ses parents",
    "deviendra célèbre pour une raison absurde",
    "sera le/la grand-parent le/la plus cool",
    "partira en retraite sur un voilier",
    "survivrait le plus longtemps à une apocalypse zombie",
    "gagnera au Loto et perdra le ticket",
    "ouvrira un bar avec un nom terrible",
    "se fera cryogéniser",
    "finira maire de son village",
    "lancera une secte par accident",
  ]),
];

// =========================================================================
// « Qui de nous » — pool 18+
// =========================================================================

export const WHO_PACKS_ADULT = [
  ...quiPack("quixapp", [
    "a le plus de matchs en attente sur les applis",
    "a déjà swipé quelqu'un de cette table",
    "a déjà fait un date le midi et un autre le soir",
    "ment le plus sur son âge sur les applis",
    "a déjà été reconnu(e) par un ancien match en pleine rue",
    "envoie le premier message le plus osé",
    "a déjà fini au lit avec un match avant même le premier verre",
    "a déjà ghosté quelqu'un en plein date en partant aux toilettes",
    "a la bio Tinder la plus gênante",
    "a déjà matché avec son/sa prof ou son/sa boss",
    "passe ses soirées à swiper sans jamais sortir",
    "a déjà demandé à un(e) pote de l'appeler pour s'échapper d'un date",
  ]),
  ...quiPack("quixlit", [
    "a le plus d'endurance au lit (selon ses dires)",
    "est le/la plus bruyant(e) au lit",
    "a déjà fait l'amour dans une voiture garée en pleine ville",
    "a la collection de sextoys la plus impressionnante",
    "s'est déjà endormi(e) en plein acte",
    "a déjà fait l'amour au bureau après les heures",
    "garde ses chaussettes au lit",
    "a déjà couché avec quelqu'un dans un lit superposé",
    "a déjà fait l'amour à la belle étoile",
    "prendrait le plus de risques pour un plan d'un soir",
    "a déjà dû expliquer une marque suspecte à sa famille",
    "a déjà laissé un suçon visible avant un repas de famille",
    "a déjà pris rendez-vous chez le médecin après une acrobatie ratée",
    "parle comme dans un film porno sans le savoir",
    "a déjà fait l'amour pendant qu'un film d'horreur passait",
  ]),
  ...quiPack("quixgen", [
    "a déjà été surpris(e) par ses parents en plein acte",
    "a déjà envoyé un sexto à sa mère par erreur",
    "a les ex les plus nombreux dans ce groupe",
    "a déjà dragué la sœur ou le frère d'un(e) pote",
    "garde des souvenirs de chacun de ses ex",
    "a déjà fini en soirée avec deux personnes qui se connaissaient",
    "a déjà été pris(e) en photo en sous-vêtements sur un balcon",
    "a déjà menti sur sa première fois",
    "a déjà ramené quelqu'un chez ses parents en douce",
    "a déjà fait une soirée strip-poker qui a dérapé",
    "écrirait le roman érotique le plus gênant",
    "a déjà dû fuir par une fenêtre",
  ]),
];
