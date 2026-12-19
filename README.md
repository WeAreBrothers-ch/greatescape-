# The Great Escape : le site

Le nouveau site du Great Escape, bar-restaurant rue de la Madeleine 18 à Lausanne.
Six pages : l'accueil, le menu, les matchs, le bar, les infos et la page « introuvable ».
La direction artistique et ses raisons sont dans `DIRECTION-ARTISTIQUE.md`.

## Voir le site sur son ordinateur

Il faut Node 24 ou plus récent.

```bash
npm install        # une seule fois
npm run apercu     # construit le site puis l'ouvre sur http://localhost:8020
```

Si le port est déjà pris : `PORT=8030 npm run apercu`.

## Changer le contenu

Tout le contenu du bar est dans le dossier `contenu/`, un fichier par sujet. Pas besoin de
toucher au code.

| Fichier | Ce qu'il contient | Quand le changer |
|---|---|---|
| `matchs.json` | les matchs retransmis : sport (`foot`, `rugby` ou `hockey`), coup d'envoi, affiche | chaque semaine |
| `cartes.json` | le menu midi (avec ses dates `du` et `au`), la carte de tous les jours, le brunch. Sur le site, une carte s'affiche à la fois ; la première du fichier est ouverte à l'arrivée ; `onglet` donne un nom plus court à la barre du haut | le menu midi chaque semaine, le reste quand la carte change |
| `affiches.json` | les affiches de la rubrique « À l'affiche », avec leur date de fin et, si besoin, leurs prix (`prix` : un nom et un montant par ligne) | à chaque événement |
| `reglages.json` | téléphone, e-mail, adresse, horaires du bar et de la cuisine, réseaux sociaux | rarement |
| `accueil.json`, `bar.json`, `jobs.json` | les textes de l'accueil, de la page du bar, de l'offre d'emploi ; les textes de la une (`une` : le nom, le texte de l'encoche, la ligne du bas) et les photos : à l'accueil, celle de la une, celle de la terrasse (`photos`) et une par rubrique de la grande liste (`rubriques`), reprise en tête de la page du menu, des matchs et du bar ; au bar, une photo et un lien par lieu (`sections`) | rarement |

**Mettre un plat en avant sur une fiche de couleur.** Dans `cartes.json`, ajouter `"fiche": {}` à
son plat : il garde sa place dans la liste et gagne une fiche, en tête de sa carte. Trois fiches par
carte, pas plus : un test le vérifie. Pour la retirer, effacer `"fiche"`. On peut la remplir :
- `"image"` : la photo du plat, comme pour les autres images ;
- `"photoProvisoire": true` : la photo ne montre pas ce plat. Elle n'apparaît que dans l'aperçu
  local, avec la mention « Photo provisoire », jamais sur le site en ligne.

Les couleurs se mettent toutes seules. Le menu midi n'a pas de fiches : il change chaque semaine.

Les heures s'écrivent `2026-12-12T16:00` (heure de Lausanne) et les dates `2026-12-12`.
Les prix s'écrivent `26.–`, `Dès 6.–`, `+5.–` ou `7.50`.

**Rien de périmé ne s'affiche.** Un match disparaît deux heures et demie après le coup
d'envoi, le menu midi le soir de son dernier jour, une affiche le soir de sa date de fin.
Le site fait ce tri lui-même, même si personne ne le reconstruit. Quand il ne reste rien, il
l'écrit (« Pas de match annoncé pour l'instant »).

**Une erreur de frappe ne casse pas le site en ligne.** À la construction, chaque valeur est
vérifiée ; si quelque chose cloche, la construction s'arrête avec un message qui dit quel
fichier et quelle ligne corriger, et l'ancienne version reste en ligne.

**La typographie se fait toute seule** : apostrophes, guillemets « », espaces fines avant
« : ; ! ? », prix en `26.–`. On peut taper le texte normalement.

## Ajouter une photo ou une affiche

1. Déposer l'original dans `matiere/photos/` ou `matiere/affiches/`.
2. Ajouter sa recette (nom et largeurs) dans `src/outils/images.ts`.
3. `npm run images` (il faut ImageMagick et potrace).
4. Citer l'image dans le fichier de contenu, avec un texte qui la décrit (`alt`).

## Mettre en ligne

Le site est prévu pour Vercel (`vercel.json` : construction, en-têtes de sécurité, cache).
`npm run build` vérifie les types, lance les 43 tests et construit le site dans `dist/`.

Conseil : programmer une reconstruction chaque nuit (un « Deploy Hook » Vercel appelé par
une tâche planifiée). Le tri des contenus périmés marche déjà dans le navigateur, mais la
reconstruction garde aussi les moteurs de recherche à jour.

### Sur GitHub Pages

`.github/workflows/github-pages.yml` publie le site sur `https://wearebrothers-ch.github.io/greatescape-/`
à chaque poussée sur `main`. À faire une fois : **Settings › Pages › Source : « GitHub Actions »**.
Le site y vit dans un dossier : `SITE_URL` donne ce dossier à la construction.

## Les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run apercu` | construit et ouvre le site en local |
| `npm run build` | vérifie tout, puis construit (c'est ce que fait Vercel) |
| `npm test` | lance les tests |
| `npm run images` | recrée les images du site depuis `matiere/` |

## Comment c'est fait

- `src/construction/` écrit les pages HTML à partir du contenu (rien n'est rendu par le
  navigateur : Google et les robots lisent tout).
- `src/navigateur/` est le seul JavaScript du site : le tri des contenus périmés, la phrase
  « Ouvert maintenant, jusqu'à 1h » et le repère de la rubrique qu'on est en train de lire au menu.
- `src/commun/` contient les règles partagées par les deux : l'heure de Lausanne, les horaires,
  la typographie française.
- `statique/` contient les styles (un fichier par partie), la police Special Elite hébergée
  avec le site et les images optimisées.
