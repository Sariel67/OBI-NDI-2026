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

La page utilise `Emperor_penguin.webp` (220 × 322, qualité WebP 85), `UnifrakturMaguntia-Regular.woff2` et `tux-sprite.webp` (spritesheet 768 × 640 en WebP sans perte). La spritesheet conserve exactement les pixels du PNG intégré d’origine, tout en passant de 374 626 à 248 194 octets. Son extraction réduit `index.html` de 524 839 à 25 335 octets. Les originaux non optimisés ont été supprimés.

La photo WebP est de Michael Van Woert / NOAA, dans le domaine public via Wikimedia Commons. La police WOFF2 est distribuée sous la licence SIL Open Font License 1.1 ; le texte de la licence est fourni dans `OFL.txt`.

## Construire et lancer

Depuis la racine du dépôt, lancez `docker compose up --build`. Le premier build nécessite Internet pour télécharger Alpine et installer Lighttpd. L’image finale contient le serveur, le site et ses assets locaux : il n’y a pas d’image de base séparée à transférer.

Après ce premier build, `docker compose up --pull never` réutilise l’image locale sans la reconstruire ni la télécharger. Pour intégrer des modifications, utilisez `docker compose up --build` ; les couches déjà construites sont réutilisées. Un cache supprimé ou une modification des dépendances peut nécessiter Internet.

Pour transférer l’application vers un autre ordinateur sans la reconstruire, exportez l’image finale avec `docker save -o obi-ndi-2026.tar obi-ndi-2026:local`, puis chargez-la sur l’autre ordinateur avec `docker load -i obi-ndi-2026.tar`. L’image transférée contient déjà Alpine, Lighttpd, le site et tous ses assets.

Le port `8081` est publié pour rester accessible depuis l’hôte. Le front-end ne charge aucune ressource externe. Ouvrez [http://localhost:8081](http://localhost:8081) pour la page d’accueil, puis suivez le lien « Jouer avec Tux ». Pour arrêter le site, lancez `docker compose down`.

Le workflow de publication GHCR utilise aussi `Docker/Dockerfile.publish` et nécessite Internet.
