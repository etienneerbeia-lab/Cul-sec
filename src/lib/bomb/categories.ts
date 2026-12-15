// Catégories de la Bombe. `answers` sert aux bots (et à rien d'autre :
// les humains répondent ce qu'ils veulent, la table juge à voix haute).
// Assez de réponses par catégorie pour tenir une bombe de 45 s.

export interface BombCategory {
  id: string;
  label: string;
  placeholder: string;
  answers: string[];
}

export const BOMB_CATEGORIES: BombCategory[] = [
  {
    id: "bomb-biere",
    label: "Marques de bière",
    placeholder: "Une marque de bière…",
    answers: ["Heineken", "Kronenbourg", "Leffe", "Grimbergen", "1664", "Desperados", "Corona", "Guinness", "Chimay", "Duvel", "Pelforth", "Affligem", "Carlsberg", "Stella Artois", "Hoegaarden", "Brooklyn", "Paulaner", "Delirium"],
  },
  {
    id: "bomb-cocktails",
    label: "Cocktails",
    placeholder: "Un cocktail…",
    answers: ["Mojito", "Spritz", "Piña colada", "Margarita", "Caïpirinha", "Cosmopolitan", "Sex on the beach", "Daiquiri", "Negroni", "Moscow mule", "Long Island", "Tequila sunrise", "Bloody Mary", "Gin tonic", "Cuba libre", "Old fashioned", "Mai tai", "Expresso martini"],
  },
  {
    id: "bomb-fromages",
    label: "Fromages",
    placeholder: "Un fromage…",
    answers: ["Comté", "Camembert", "Roquefort", "Brie", "Reblochon", "Munster", "Beaufort", "Cantal", "Morbier", "Saint-Nectaire", "Raclette", "Mozzarella", "Chèvre", "Emmental", "Tomme", "Maroilles", "Époisses", "Parmesan"],
  },
  {
    id: "bomb-pays-europe",
    label: "Pays d'Europe",
    placeholder: "Un pays d'Europe…",
    answers: ["France", "Espagne", "Italie", "Portugal", "Belgique", "Suisse", "Allemagne", "Autriche", "Pologne", "Grèce", "Irlande", "Suède", "Norvège", "Danemark", "Finlande", "Croatie", "Hongrie", "Roumanie"],
  },
  {
    id: "bomb-capitales",
    label: "Capitales du monde",
    placeholder: "Une capitale…",
    answers: ["Paris", "Rome", "Madrid", "Lisbonne", "Berlin", "Londres", "Tokyo", "Pékin", "Ottawa", "Canberra", "Brasília", "Le Caire", "Dakar", "Rabat", "Oslo", "Athènes", "Moscou", "Buenos Aires"],
  },
  {
    id: "bomb-villes-fr",
    label: "Villes de France",
    placeholder: "Une ville de France…",
    answers: ["Lyon", "Marseille", "Lille", "Bordeaux", "Toulouse", "Nantes", "Nice", "Strasbourg", "Rennes", "Montpellier", "Brest", "Grenoble", "Dijon", "Reims", "Angers", "Perpignan", "Annecy", "Caen"],
  },
  {
    id: "bomb-chanteurs-fr",
    label: "Chanteurs et chanteuses français",
    placeholder: "Un chanteur, une chanteuse…",
    answers: ["Johnny Hallyday", "Édith Piaf", "Stromae", "Angèle", "Aya Nakamura", "Orelsan", "Jul", "Indochine", "Céline Dion", "Mylène Farmer", "Renaud", "Goldman", "Vianney", "Zaz", "Clara Luciani", "Christine and the Queens", "Gims", "Louane"],
  },
  {
    id: "bomb-disney",
    label: "Films Disney",
    placeholder: "Un film Disney…",
    answers: ["Le Roi lion", "Aladdin", "La Reine des neiges", "Mulan", "Hercule", "Pocahontas", "Bambi", "Dumbo", "Raiponce", "Vaiana", "Encanto", "Tarzan", "Cendrillon", "Blanche-Neige", "La Belle et la Bête", "Le Livre de la jungle", "Les 101 Dalmatiens", "Zootopie"],
  },
  {
    id: "bomb-series",
    label: "Séries télé",
    placeholder: "Une série…",
    answers: ["Friends", "Game of Thrones", "Breaking Bad", "Stranger Things", "Kaamelott", "Lupin", "The Office", "La Casa de Papel", "Dix pour cent", "Les Simpson", "Squid Game", "Dark", "Sherlock", "Peaky Blinders", "The Crown", "Plus belle la vie", "Mercredi", "Euphoria"],
  },
  {
    id: "bomb-voitures",
    label: "Marques de voiture",
    placeholder: "Une marque de voiture…",
    answers: ["Renault", "Peugeot", "Citroën", "Tesla", "Ferrari", "Porsche", "BMW", "Audi", "Mercedes", "Fiat", "Toyota", "Volkswagen", "Dacia", "Lamborghini", "Kia", "Volvo", "Mini", "Alfa Romeo"],
  },
  {
    id: "bomb-fruits",
    label: "Fruits",
    placeholder: "Un fruit…",
    answers: ["Pomme", "Banane", "Fraise", "Kiwi", "Mangue", "Ananas", "Cerise", "Abricot", "Pêche", "Poire", "Framboise", "Myrtille", "Litchi", "Papaye", "Figue", "Melon", "Pastèque", "Grenade"],
  },
  {
    id: "bomb-animaux-ferme",
    label: "Animaux de la ferme",
    placeholder: "Un animal de la ferme…",
    answers: ["Vache", "Cochon", "Poule", "Mouton", "Chèvre", "Cheval", "Âne", "Canard", "Oie", "Lapin", "Dindon", "Coq", "Taureau", "Chien", "Chat", "Veau", "Poussin", "Agneau"],
  },
  {
    id: "bomb-sports",
    label: "Sports olympiques",
    placeholder: "Un sport…",
    answers: ["Natation", "Judo", "Escrime", "Athlétisme", "Handball", "Basket", "Tennis", "Boxe", "Aviron", "Cyclisme", "Gymnastique", "Tir à l'arc", "Volley", "Surf", "Skateboard", "Breakdance", "Rugby à 7", "Équitation"],
  },
  {
    id: "bomb-footballeurs",
    label: "Footballeurs",
    placeholder: "Un footballeur…",
    answers: ["Mbappé", "Zidane", "Messi", "Ronaldo", "Griezmann", "Benzema", "Henry", "Platini", "Neymar", "Pelé", "Maradona", "Giroud", "Ribéry", "Pogba", "Haaland", "Dembélé", "Cantona", "Kanté"],
  },
  {
    id: "bomb-marques-luxe",
    label: "Marques de luxe",
    placeholder: "Une marque de luxe…",
    answers: ["Chanel", "Dior", "Louis Vuitton", "Hermès", "Gucci", "Prada", "Cartier", "Rolex", "Balenciaga", "Saint Laurent", "Givenchy", "Versace", "Celine", "Fendi", "Burberry", "Chloé", "Lacoste", "Moncler"],
  },
  {
    id: "bomb-fastfood",
    label: "Chaînes de fast-food",
    placeholder: "Un fast-food…",
    answers: ["McDonald's", "Burger King", "KFC", "Quick", "Subway", "Five Guys", "O'Tacos", "Domino's", "Pizza Hut", "Starbucks", "Taco Bell", "Popeyes", "Big Fernand", "Del Arte", "Columbus Café", "Pomme de Pain", "Brioche Dorée", "Paul"],
  },
  {
    id: "bomb-jeux-video",
    label: "Jeux vidéo",
    placeholder: "Un jeu vidéo…",
    answers: ["Mario Kart", "Zelda", "Fortnite", "Minecraft", "FIFA", "Tetris", "Pokémon", "GTA", "Call of Duty", "Animal Crossing", "Sims", "League of Legends", "Rayman", "Pac-Man", "Street Fighter", "Overwatch", "Among Us", "Candy Crush"],
  },
  {
    id: "bomb-super-heros",
    label: "Super-héros",
    placeholder: "Un super-héros…",
    answers: ["Batman", "Superman", "Spider-Man", "Iron Man", "Wonder Woman", "Hulk", "Thor", "Captain America", "Black Panther", "Flash", "Aquaman", "Wolverine", "Deadpool", "Black Widow", "Doctor Strange", "Ant-Man", "Green Lantern", "Catwoman"],
  },
  {
    id: "bomb-legumes",
    label: "Légumes",
    placeholder: "Un légume…",
    answers: ["Carotte", "Poireau", "Courgette", "Aubergine", "Brocoli", "Chou-fleur", "Épinard", "Haricot vert", "Petit pois", "Radis", "Navet", "Poivron", "Concombre", "Betterave", "Artichaut", "Asperge", "Céleri", "Potiron"],
  },
  {
    id: "bomb-alcools",
    label: "Alcools forts",
    placeholder: "Un alcool…",
    answers: ["Vodka", "Rhum", "Whisky", "Tequila", "Gin", "Cognac", "Calvados", "Armagnac", "Pastis", "Mezcal", "Absinthe", "Get 27", "Limoncello", "Jägermeister", "Grappa", "Saké", "Chartreuse", "Ouzo"],
  },
  {
    id: "bomb-vins",
    label: "Vins et régions viticoles",
    placeholder: "Un vin, une région…",
    answers: ["Bordeaux", "Bourgogne", "Champagne", "Beaujolais", "Chablis", "Sancerre", "Muscadet", "Côtes-du-Rhône", "Chinon", "Saint-Émilion", "Gewurztraminer", "Riesling", "Châteauneuf-du-Pape", "Pomerol", "Cahors", "Gaillac", "Jurançon", "Vouvray"],
  },
  {
    id: "bomb-reseaux",
    label: "Applis sur ton téléphone",
    placeholder: "Une appli…",
    answers: ["Instagram", "TikTok", "WhatsApp", "Snapchat", "Spotify", "YouTube", "Netflix", "Uber", "Deliveroo", "Waze", "Tinder", "BeReal", "Vinted", "Leboncoin", "Doctolib", "Lydia", "Shazam", "Duolingo"],
  },
  {
    id: "bomb-prenoms-e",
    label: "Prénoms qui finissent par « e »",
    placeholder: "Un prénom…",
    answers: ["Julie", "Camille", "Claire", "Sophie", "Pierre", "Alexandre", "Jérôme", "Hélène", "Marie", "Léonie", "Maxime", "Théophile", "Agathe", "Charlotte", "Clémence", "Aurélie", "Victoire", "Joséphine"],
  },
  {
    id: "bomb-danses",
    label: "Danses",
    placeholder: "Une danse…",
    answers: ["Salsa", "Tango", "Valse", "Rock", "Hip-hop", "Bachata", "Kizomba", "Flamenco", "Moonwalk", "Macarena", "Twist", "Madison", "Breakdance", "Zumba", "Cha-cha-cha", "Samba", "Charleston", "Polka"],
  },
];
