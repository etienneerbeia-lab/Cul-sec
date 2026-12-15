// Bombe : une catégorie, une bombe qui passe de main en main. Pour la
// passer, il faut donner une réponse de la catégorie. Le minuteur est
// caché : celui qui la tient quand elle explose boit.

export interface BombAnswer {
  slug: string;
  text: string;
}

export interface BombState {
  categoryId: string;
  category: string;
  // Texte d'aide du champ (« Une marque de bière… »).
  placeholder: string;
  holder: string;
  // Heure serveur du début, pour que l'animation s'agite avec le temps
  // écoulé (jamais avec le temps restant).
  startedAt: number;
  // SECRET : heure serveur de l'explosion. Retirée de la vue des joueurs
  // tant que la bombe n'a pas explosé (voir lib/game/view.ts).
  explodeAt: number;
  // Heure serveur du dernier passage : le délai d'attente de la manche
  // est recalculé à partir d'elle pour tomber pile sur explodeAt.
  lastPassAt: number;
  answers: BombAnswer[];
  // Rempli à l'explosion.
  explodedOn?: string;
}
