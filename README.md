# OBI-1 — Nuit de l’Info 2026

Dépôt de l’équipe OBI-1 pour la Nuit de l’Info 2026.

## Publier l’image Docker

Quand l’image est prête, lancez manuellement le workflow **Publish Docker image** depuis l’onglet **Actions** du dépôt GitHub. Il publie l’image sur GHCR avec les tags `latest` et le SHA du commit.

Après la première publication, rendez le package public depuis ses paramètres GitHub si vous souhaitez que tout le monde puisse le télécharger. L’image sera disponible à l’adresse `ghcr.io/sariel67/obi-ndi-2026`.

## Optimiser les médias

Pour limiter la taille de l’image Docker, optimisez les médias avant de les ajouter dans `frontend/` :

- **Audio** : utilisez Opus (environ 24–40 kbit/s mono pour la voix, 96–128 kbit/s stéréo pour la musique). Préférez MP3 si une compatibilité maximale avec les navigateurs est nécessaire. N’ajoutez pas les fichiers WAV originaux.
- **Photos et arrière-plans** : privilégiez AVIF ou WebP.
- **Logos et icônes** : utilisez SVG pour les illustrations vectorielles.
- **Sprites transparents** : utilisez un PNG optimisé ou du WebP sans perte. Pour le pixel art, vérifiez que l’encodage est sans perte afin d’éviter le flou.
- **Animations en sprites** : recadrez les marges transparentes et supprimez les images inutilisées. Une spritesheet réduit les requêtes, mais pas forcément le poids total. Pour les animations longues ou volumineuses, envisagez une vidéo ou un WebP animé.
- N’incluez que les médias optimisés réellement utilisés par le site. Pour une grande collection, hébergez les fichiers séparément plutôt que dans l’image Docker.

## Assets locaux de la page Tux

La page utilise `Emperor_penguin.webp` (220 × 322, WebP qualité 82, 12 342 octets), `UnifrakturMaguntia-Regular.woff2` (subset de 2 920 octets contenant les glyphes du titre) et `tux-sprite.webp` (spritesheet 768 × 640 en WebP sans perte, 248 194 octets). La page 2 réutilise désormais cette spritesheet plutôt que de l’intégrer en base64 : son HTML passe de 546 707 à 47 203 octets. Les morceaux locaux de `musique/` sont associés aux pages du parcours et tentent de démarrer dès l’affichage de leur page. La préférence « muet » reste respectée. Les navigateurs peuvent bloquer l’autoplay sonore ; le site ne peut pas contourner cette restriction, et une interaction ou l’autorisation d’autoplay du site peut alors être nécessaire. Les 17 MP3 présents sont en stéréo 44,1 kHz à 112 kbit/s (taille totale : 5 958 872 octets). « Nous sommes en guerre » est associé à la page du confinement 2020 ; « Entrée en vigueur » à la page AI Act 2024. Le réencodage de ces deux morceaux de 128 à 112 kbit/s a économisé respectivement 13 059 et 31 344 octets. Le dossier ne contient pas de vidéo. La spritesheet conserve exactement les pixels du PNG intégré d’origine, tout en passant de 374 626 à 248 194 octets.

La police a été sous-échantillonnée pour le seul titre « Tux_LeManchot » : si ce texte change, régénérez le subset avec les nouveaux caractères. Les originaux des médias réencodés ne sont pas conservés dans le dépôt.

La photo WebP est de Michael Van Woert / NOAA, dans le domaine public via Wikimedia Commons. La police WOFF2 est distribuée sous la licence SIL Open Font License 1.1 ; le texte de la licence est fourni dans `OFL.txt`.

## Construire et lancer

Après avoir téléchargé ou cloné tout le dépôt, le build ne nécessite plus Internet : les archives `lighttpd-rootfs-amd64.tar.gz` et `lighttpd-rootfs-arm64.tar.gz` incluses contiennent Alpine avec Lighttpd. Le Dockerfile les ajoute à l’image avec le site et ses assets locaux ; Compose désactive le réseau du build et les téléchargements de bases. Depuis la racine, lancez `docker compose up --build`. Cela fonctionne sur les machines amd64 et arm64. Pour construire sans lancer le site, lancez `docker build --network=none --pull=false -f Docker/Dockerfile -t obi-ndi-2026:local .`.

Après le build, lancez `docker compose up --pull never` pour réutiliser l’image locale sans la reconstruire ni la télécharger. Pour intégrer des modifications du site, utilisez de nouveau `docker compose up --build`.

Pour ne transférer que l’image finale, exportez-la avec `docker save -o obi-ndi-2026.tar obi-ndi-2026:local`, puis chargez-la sur l’autre ordinateur avec `docker load -i obi-ndi-2026.tar`. Elle contient Alpine, Lighttpd, le site et tous ses assets.

Le port `8081` est publié pour rester accessible depuis l’hôte. Le front-end ne charge aucune ressource externe. Ouvrez [http://localhost:8081](http://localhost:8081) pour la page d’accueil, puis suivez le lien « Jouer avec Tux ». Pour arrêter le site, lancez `docker compose down`.

Le workflow de publication GHCR utilise le même fichier `Docker/Dockerfile` que le build local. La publication vers GHCR nécessite Internet ; le build de l’image, lui, utilise les runtimes inclus et n’en nécessite pas.
