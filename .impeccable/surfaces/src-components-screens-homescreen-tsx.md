---
version: 1
slug: "src-components-screens-homescreen-tsx"
primary_target: "src/components/screens/HomeScreen.tsx"
related_targets: ["src/components/screens/LobbyScreen.tsx"]
---

# Accueil et salon

Scope: HomeScreen (choix, créer, rejoindre) et LobbyScreen (hôte et invités, univers Soirée et Chill).
Mode: Operate. Le joueur rejoint ou règle une partie en quelques secondes, téléphone en main, dans un bar sombre.
Constraints: garder tout le contenu et les fonctions actuels (code, partage, univers, joueurs, renommage, bots, questions de la table, manches, cul sec final, mini-jeux, mode 18+ avec confirmation). Garder les classes d'animation du salon (an-lobby-*) posées par le chantier animations.

## Direction contract

THESIS: L'accueil et le salon sont une vraie enseigne de bar en tubes néon allumée sur un mur de briques ; on refuse la carte « glass » violette générique.
OWN-WORLD: Mur de briques nuit (#140b1d, joints #0b0614), tubes néon rose #ff3d8b, ambre #ffb627, cyan #45e3ff, vert « ouvert » #9ff27a. Tubes = contour 2px plus halo et lueur interne ; éteint = verre gris sans halo. Logo et code en Monoton, sous-titre en Yellowtail, interface en Bricolage et Inter.
STORY: On voit l'enseigne s'allumer, on comprend « jeux à boire, chacun sur son tél », on touche « Ouvrir un salon » ou « J'ai un code ». Dans le salon, on lit le code sur l'enseigne, on partage, on voit chaque ami arriver comme un sous-bock lumineux, l'hôte règle et lance.
FIRST VIEWPORT: Accueil : plaque d'enseigne au tiers haut (logo ~3.4rem), panneau OUVERT, accroche, trois points en icônes tube, deux boutons tubes en bas. Salon : code en enseigne en haut, bouton partager, univers, puis sous-bocks des joueurs.
FORM: seed: none (pinned) « Choisis le 1 "enseigne néon" »
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
