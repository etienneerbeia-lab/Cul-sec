// Thèmes de Synchro : un thème court, et les réponses les plus courantes,
// de la plus jouée à la moins jouée. Les bots piochent dedans (en
// favorisant le début de la liste) pour viser la majorité comme un humain.
export interface SynchroTheme {
  id: string;
  prompt: string;
  answers: string[];
}

const T = (id: string, prompt: string, answers: string[]): SynchroTheme => ({ id: `sy:${id}`, prompt, answers });

export const SYNCHRO_THEMES: SynchroTheme[] = [
  T("fruit-rouge", "Un fruit rouge", ["Fraise", "Cerise", "Framboise", "Groseille", "Tomate"]),
  T("animal-ferme", "Un animal de la ferme", ["Vache", "Cochon", "Poule", "Mouton", "Cheval", "Chèvre"]),
  T("couleur", "Une couleur", ["Bleu", "Rouge", "Vert", "Noir", "Jaune", "Violet"]),
  T("pays-europe", "Un pays d'Europe", ["Espagne", "Italie", "Allemagne", "Belgique", "Portugal", "Suisse"]),
  T("fromage", "Un fromage", ["Camembert", "Comté", "Brie", "Roquefort", "Raclette", "Reblochon"]),
  T("cocktail", "Un cocktail", ["Mojito", "Spritz", "Margarita", "Piña colada", "Caïpirinha", "Cosmopolitan"]),
  T("biere", "Une marque de bière", ["Heineken", "Leffe", "Kronenbourg", "Desperados", "Corona", "Grimbergen"]),
  T("sport", "Un sport", ["Football", "Tennis", "Rugby", "Basket", "Natation", "Handball"]),
  T("superheros", "Un super-héros", ["Batman", "Superman", "Spider-Man", "Iron Man", "Hulk", "Wonder Woman"]),
  T("legume", "Un légume", ["Carotte", "Tomate", "Courgette", "Poireau", "Brocoli", "Haricot"]),
  T("instrument", "Un instrument de musique", ["Guitare", "Piano", "Batterie", "Violon", "Trompette", "Flûte"]),
  T("ville-france", "Une ville de France", ["Paris", "Marseille", "Lyon", "Bordeaux", "Toulouse", "Lille"]),
  T("plat-francais", "Un plat français", ["Raclette", "Bœuf bourguignon", "Pot-au-feu", "Blanquette", "Tartiflette", "Cassoulet"]),
  T("fast-food", "Un truc qu'on mange au fast-food", ["Burger", "Frites", "Nuggets", "Kebab", "Pizza", "Tacos"]),
  T("mer-animal", "Un animal marin", ["Requin", "Dauphin", "Baleine", "Poulpe", "Méduse", "Tortue"]),
  T("dessert", "Un dessert", ["Tiramisu", "Mousse au chocolat", "Crème brûlée", "Fondant", "Tarte", "Glace"]),
  T("boisson-chaude", "Une boisson chaude", ["Café", "Thé", "Chocolat chaud", "Vin chaud", "Tisane"]),
  T("film-disney", "Un film Disney", ["Le Roi lion", "La Reine des neiges", "Aladdin", "Blanche-Neige", "Cendrillon", "Mulan"]),
  T("vacances", "Un endroit pour partir en vacances", ["Plage", "Montagne", "Espagne", "Mer", "Italie", "Camping"]),
  T("piece-maison", "Une pièce de la maison", ["Cuisine", "Salon", "Chambre", "Salle de bain", "Toilettes", "Garage"]),
  T("metier", "Un métier", ["Médecin", "Pompier", "Professeur", "Boulanger", "Policier", "Avocat"]),
  T("fleur", "Une fleur", ["Rose", "Tulipe", "Marguerite", "Tournesol", "Orchidée", "Coquelicot"]),
  T("jeu-societe", "Un jeu de société", ["Monopoly", "Uno", "Scrabble", "Cluedo", "Dobble", "Trivial Pursuit"]),
  T("marque-voiture", "Une marque de voiture", ["Renault", "Peugeot", "Ferrari", "Tesla", "BMW", "Citroën"]),
  T("reseau-social", "Un réseau social", ["Instagram", "TikTok", "Facebook", "Snapchat", "X", "LinkedIn"]),
  T("insecte", "Un insecte", ["Mouche", "Moustique", "Abeille", "Fourmi", "Papillon", "Coccinelle"]),
  T("noel", "Un mot qui fait penser à Noël", ["Sapin", "Cadeau", "Père Noël", "Neige", "Guirlande", "Bûche"]),
  T("ete", "Un mot qui fait penser à l'été", ["Plage", "Soleil", "Glace", "Vacances", "Chaleur", "Piscine"]),
  T("apero", "Un truc qu'on mange à l'apéro", ["Chips", "Cacahuètes", "Saucisson", "Olives", "Tapenade", "Fromage"]),
  T("alcool-fort", "Un alcool fort", ["Vodka", "Whisky", "Rhum", "Tequila", "Gin", "Pastis"]),
  T("vin", "Une région de vin", ["Bordeaux", "Bourgogne", "Champagne", "Alsace", "Beaujolais", "Provence"]),
  T("dessin-anime", "Un dessin animé", ["Pokémon", "Bob l'éponge", "Les Simpson", "Dragon Ball", "Scooby-Doo", "Tom et Jerry"]),
  T("chanteur-fr", "Un chanteur français", ["Johnny Hallyday", "Stromae", "Jul", "Orelsan", "Renaud", "Aznavour"]),
  T("emoji", "Un emoji", ["Cœur", "Pouce", "Rire", "Feu", "Aubergine", "Clin d'œil"]),
  T("contes", "Un personnage de conte", ["Blanche-Neige", "Cendrillon", "Pinocchio", "Petit Chaperon rouge", "Loup", "Sorcière"]),
  T("planete", "Une planète", ["Mars", "Terre", "Jupiter", "Saturne", "Vénus", "Mercure"]),
  T("fete", "Ce qui ne manque jamais en soirée", ["Musique", "Alcool", "Bière", "Chips", "Copains", "Danse"]),
  T("excuse", "Une excuse pour ne pas venir", ["Malade", "Fatigué", "Travail", "Boulot", "Migraine", "Enfants"]),
  T("partir-ile", "Un objet à emporter sur une île déserte", ["Couteau", "Briquet", "Livre", "Téléphone", "Eau", "Allumettes"]),
  T("peur", "Une phobie", ["Araignée", "Vide", "Serpent", "Noir", "Clown", "Avion"]),
  T("arbre", "Un arbre", ["Chêne", "Sapin", "Palmier", "Bouleau", "Pommier", "Saule"]),
  T("oiseau", "Un oiseau", ["Pigeon", "Aigle", "Moineau", "Perroquet", "Corbeau", "Mouette"]),
  T("bonbon", "Un bonbon", ["Fraise Tagada", "Dragibus", "Crocodile", "Chamallow", "Carambar", "Haribo"]),
  T("capitale", "Une capitale", ["Paris", "Londres", "Rome", "Madrid", "Berlin", "Tokyo"]),
  T("langue", "Une langue étrangère", ["Anglais", "Espagnol", "Allemand", "Italien", "Chinois", "Japonais"]),
  T("signe", "Un signe du zodiaque", ["Lion", "Scorpion", "Bélier", "Balance", "Gémeaux", "Vierge"]),
  T("matiere", "Une matière à l'école", ["Maths", "Français", "Histoire", "Sport", "Anglais", "Physique"]),
  T("fruit-exotique", "Un fruit exotique", ["Mangue", "Ananas", "Banane", "Kiwi", "Noix de coco", "Papaye"]),
  T("film-peur", "Un film d'horreur", ["Scream", "Saw", "Conjuring", "Ça", "L'Exorciste", "Annabelle"]),
  T("rouge", "Un truc rouge", ["Pompier", "Fraise", "Tomate", "Sang", "Coquelicot", "Ferrari"]),
  T("jaune", "Un truc jaune", ["Soleil", "Banane", "Citron", "Poussin", "Taxi", "Pikachu"]),
  T("anniversaire", "Un mot qui fait penser à un anniversaire", ["Gâteau", "Bougie", "Cadeau", "Fête", "Ballon", "Chanson"]),
  T("magasin", "Une enseigne de magasin", ["Ikea", "Carrefour", "Decathlon", "Lidl", "Leclerc", "Zara"]),
  T("pizza", "Une garniture de pizza", ["Fromage", "Jambon", "Champignon", "Chorizo", "Ananas", "Olive"]),
  T("lendemain", "Un remède contre la gueule de bois", ["Eau", "Dormir", "Doliprane", "Café", "Kebab", "Coca"]),
  T("serie", "Une série", ["Friends", "Game of Thrones", "Breaking Bad", "Stranger Things", "La Casa de Papel", "The Office"]),
  T("chien", "Une race de chien", ["Labrador", "Berger allemand", "Chihuahua", "Golden retriever", "Bouledogue", "Caniche"]),
  T("jeu-video", "Un jeu vidéo", ["Mario", "Fortnite", "FIFA", "Minecraft", "Zelda", "GTA"]),
];

// Thèmes du mode 18+ : mélangés aux autres quand l'hôte l'a activé.
export const SYNCHRO_THEMES_ADULT: SynchroTheme[] = [
  T("a-lieu", "Un endroit insolite pour s'embrasser", ["Ascenseur", "Voiture", "Plage", "Cinéma", "Toilettes", "Avion"]),
  T("a-appli", "Une appli de rencontre", ["Tinder", "Bumble", "Hinge", "Happn", "Meetic", "Grindr"]),
  T("a-tenue", "Ce qu'on regarde en premier chez quelqu'un", ["Yeux", "Sourire", "Fesses", "Mains", "Cheveux", "Bouche"]),
  T("a-rdv", "Le pire endroit pour un premier rendez-vous", ["McDo", "Cimetière", "Chez ses parents", "Piscine", "Kebab", "Église"]),
  T("a-ex", "Un mot pour parler de son ex", ["Toxique", "Menteur", "Erreur", "Nul", "Folle", "Fantôme"]),
  T("a-nuit", "Un truc qu'on regrette le lendemain d'une soirée", ["Texto", "Shot", "Ex", "Tequila", "Photo", "Kebab"]),
];

export function synchroThemePool(adult: boolean): SynchroTheme[] {
  return adult ? [...SYNCHRO_THEMES_ADULT, ...SYNCHRO_THEMES] : SYNCHRO_THEMES;
}
