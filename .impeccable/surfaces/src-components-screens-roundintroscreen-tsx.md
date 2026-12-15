---
version: 1
slug: "src-components-screens-roundintroscreen-tsx"
primary_target: "src/components/screens/RoundIntroScreen.tsx"
related_targets: ["src/components/screens/FinalScreen.tsx","src/components/GameApp.tsx"]
---

# Écrans de jeu de la Soirée

Scope: intro de manche (RoundIntroScreen), verdict et podium final (FinalScreen), et les commandes communes des mini-jeux (boutons, chrono, lignes joueurs, menu) sur le mur de briques. Univers Chill exclu : ses tables de casino gardent leur propre décor.
Mode: Operate, avec un moment signé (l'enseigne qui s'allume). Téléphone en main, pièce sombre, la table attend l'hôte.
Constraints: mécanique inchangée (l'hôte lance la manche, règles dans le menu). Garder les animations existantes (balayage de manche, confettis, mousse, podium qui monte, couronne qui tombe). Emojis des jeux laissés en place : un autre chantier les remplace par des pictos néon.

## Direction contract

THESIS: Chaque manche s'ouvre comme une enseigne de bar qu'on allume ; on refuse la tuile d'icône glossy et le titre en dégradé.
OWN-WORLD: Monde « Enseigne néon » hérité du salon : mur de briques, plaque en plexi à quatre vis, tube 2px avec halo et lueur interne. Une couleur de tube par jeu (rose, cyan, ambre, vert). Nom du jeu en Monoton, accroche en Yellowtail, interface en Bricolage et Inter.
STORY: On voit le cadre grésiller, les lettres s'allumer une à une (une lettre fatiguée en dernier), on lit l'accroche, on voit où on en est (ampoules des manches), l'hôte touche « C'est parti ! ». En fin de soirée, « Le verdict » s'allume, le perdant est sur la plaque, les trois caissons du podium montent puis s'allument.
FIRST VIEWPORT: Intro : plaque pleine largeur au centre, icône puis nom du jeu en tube ; accroche cursive dessous ; manche et ampoules ; lien règles ; bouton tube rose dans la zone du pouce.
FORM: seed: none (pinned) « Étendre le design Enseigne néon aux écrans de jeu », maquette « Intro de manche en enseigne ».
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
