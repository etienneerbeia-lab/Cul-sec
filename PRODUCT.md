# Product

<!-- impeccable:product-schema 1 -->

> Rédigé à partir du dépôt et des messages d'Etienne (décembre 2026), sans entretien dédié. Les points marqués « déduit » restent à confirmer.

## Platform

web

## Users

Des groupes d'amis en soirée, de 1 à 8 joueurs assis ensemble, chacun sur son propre téléphone, souvent dans une pièce sombre, avec de la musique et un verre à la main. Une personne (l'hôte) ouvre le salon et règle la partie ; les autres rejoignent avec un code ou un lien.

## Product Purpose

Cul-Sec enchaîne des mini-jeux à boire tirés au hasard et compte les gorgées de chacun, pour que personne n'ait à arbitrer. À la fin, un classement désigne qui boit le cul sec. Un univers « Chill » propose des jeux de casino sans gorgées, avec des jetons.

## Positioning

Chaque joueur joue sur son téléphone, en même temps, dans le même salon : l'appli tient le score, les règles et le rythme. Les mini-jeux (Plus ou Moins, Poker, Bataille, Culture G, votes, Mèmes, 421, Undercover, Blackjack, Tir à l'arc, Réflexe) sont faits pour la soirée, avec bots pour jouer seul.

## Operating Context

Écrans d'accueil et salon consultés debout ou assis, le téléphone à une main, dans la pénombre (déduit). Le code du salon est lu à voix haute ou partagé par lien `/?code=ABCD`. PWA installable, mise en cache.

## Capabilities and Constraints

- Next.js 16, React 19, Tailwind 4, Upstash Redis.
- 8 places assises au plus ; les suivants regardent.
- Mode 18+ désactivé par défaut, activé seulement après confirmation explicite.
- Les questions de la table restent anonymes et chacun ne voit que les siennes.
- Polices hébergées dans le projet (pas de dépendance à Google Fonts au build).

## Brand Commitments

Nom « Cul-Sec » (écrit Cul·Sec dans le logo). Ton familier, tutoiement, humour de bar. Mention « À consommer avec modération » conservée. Ambiance de bar de nuit aux néons, confirmée par Etienne (direction « Enseigne néon », décembre 2026).

## Evidence on Hand

Aucun témoignage, chiffre d'usage ou presse : ne pas en inventer.

## Product Principles

- Le téléphone sert la soirée, pas l'inverse : lisible d'un coup d'œil, gros boutons dans la zone du pouce.
- L'appli arbitre : règles, gorgées et rythme sont gérés pour les joueurs.
- On rejoint en quelques secondes, avec un code de 4 caractères ou un lien.
- Le contenu cru reste un choix explicite de toute la table.

## Accessibility & Inclusion

Contraste lisible dans le noir, cibles de 44 px minimum, mouvement réduit respecté (déduit).
