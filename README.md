# Girovent

Jeu mobile de toupies de combat en 3D : lancer au timing, attaque, esquive, ulti, invocations, histoire et atelier de personnalisation. Univers, toupies et personnages originaux.

## Mettre en ligne avec GitHub Pages

1. Crée un dépôt et dépose tous les fichiers de ce dossier à la racine.
2. Va dans Settings > Pages > Deploy from a branch > main / root.
3. Ouvre l'adresse affichée par GitHub.

En local, ouvre simplement `index.html` : pas de serveur ni d'installation. Internet ne sert qu'à charger les polices.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page et styles |
| `data.js` | Régions, toupies, histoire |
| `lab.js` | Pièces du pack 3D Lab |
| `game.js` | Combat, invocations, atelier, écrans |
| `gl3.js` | Moteur 3D (WebGL, sans bibliothèque) |
| `x3d.js` | 204 toupies Beyblade X : lame, ratchet, bit, les 88 nouvelles et les 46 UR |
| `vraies3d.js` | Chargement et assemblage des vrais modèles 3D |
| `modeles_x/` | Modèles allégés (`.bin`) et vignettes (`v/`) |

## Réglages courants

- Taux d'invocation : `RAR` au début de `game.js` (`taux`, en %).
- Équilibrage des types : `BAL` dans `game.js`.
- Ajouter une toupie : une ligne `Nom|type|ulti` dans `data.js`, à la fin de la dernière région. Ailleurs, les numéros des toupies se décalent et les sauvegardes se mélangent.

La sauvegarde reste dans le navigateur, séparément pour chaque adresse.

## Toupies retirées

359 anciennes toupies (dessinées par le moteur) ne sont plus en jeu, mais restent dans les fichiers pour garder les numéros des sauvegardes. Tout passe par `JEU` dans `game.js` : `JEU = TOPS` les remet.

## Crédits

Formes 3D Beyblade X : outsmartchad/beyblade-x-open-3d (321GoShoot Open 3D Initiative), sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Modifications : lames redessinées à partir des silhouettes (symétrie, biseaux, gravures, vis), autres pièces allégées, couleurs adaptées, emblèmes du jeu ajoutés. Projet indépendant, non affilié à TAKARA TOMY / Hasbro.
