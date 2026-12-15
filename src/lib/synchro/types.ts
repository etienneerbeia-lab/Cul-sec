// ---------- Synchro ----------
// Un thème, chacun écrit un mot en secret ; ceux qui ne sont pas dans la
// majorité boivent. Plusieurs thèmes par manche.

export interface SynchroGroup {
  // Orthographe la plus fréquente du groupe, telle que tapée.
  label: string;
  slugs: string[];
}

export interface SynchroResult {
  prompt: string;
  // Mot de chaque joueur ("" = rien écrit à temps).
  words: Record<string, string>;
  // Du plus grand au plus petit ; les mots vides n'en font pas partie.
  groups: SynchroGroup[];
  majority: string[];
  outsiders: string[];
  // Personne n'a écrit le même mot qu'un autre : tout le monde boit.
  noSync: boolean;
}

export interface SynchroState {
  index: number; // 0-based
  count: number;
  prompts: string[];
  stage: "write" | "reveal";
  // Secret pendant l'écriture : chaque joueur ne reçoit que le sien.
  words: Record<string, string>;
  responded: string[];
  history: SynchroResult[];
}
