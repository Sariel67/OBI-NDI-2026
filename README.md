# OBI-1 — Nuit de l’Info 2026

Dépôt de l’équipe OBI-1 pour la Nuit de l’Info 2026.

## Publier l’image Docker

Quand l’image est prête, lancez manuellement le workflow **Publish Docker image** depuis l’onglet **Actions** du dépôt GitHub. Il publie l’image sur GHCR avec les tags `latest` et le SHA du commit.

Après la première publication, rendez le package public depuis ses paramètres GitHub si vous souhaitez que tout le monde puisse le télécharger. L’image sera disponible à l’adresse `ghcr.io/sariel67/obi-ndi-2026`.

## Optimiser les médias

Pour limiter la taille de l’image Docker, optimisez les médias avant de les ajouter dans `Projet/` :

- **Audio** : utilisez Opus (environ 24–40 kbit/s mono pour la voix, 96–128 kbit/s stéréo pour la musique). Préférez MP3 si une compatibilité maximale avec les navigateurs est nécessaire. N’ajoutez pas les fichiers WAV originaux.
- **Photos et arrière-plans** : privilégiez AVIF ou WebP.
- **Logos et icônes** : utilisez SVG pour les illustrations vectorielles.
- **Sprites transparents** : utilisez WebP avec transparence ou un PNG optimisé. Pour le pixel art, préférez PNG afin d’éviter le flou.
- **Animations en sprites** : recadrez les marges transparentes et supprimez les images inutilisées. Une spritesheet réduit les requêtes, mais pas forcément le poids total. Pour les animations longues ou volumineuses, envisagez une vidéo ou un WebP animé.
- N’incluez que les médias optimisés réellement utilisés par le site. Pour une grande collection, hébergez les fichiers séparément plutôt que dans l’image Docker.

## Construire hors ligne

La commande `docker compose up --build` construit l’image sans télécharger d’image ni donner accès au réseau aux étapes de build. Le conteneur est également isolé du réseau externe ; le site reste accessible sur `http://localhost:8080`. Compose utilise `Docker/Dockerfile`, qui dépend de l’image locale `obi-ndi-2026-web:latest`. Cette image doit déjà être disponible sur chaque machine ; pour la transférer hors ligne, exportez-la avec `docker save -o lighttpd-base.tar obi-ndi-2026-web:latest`, puis chargez-la avec `docker load -i lighttpd-base.tar`.

Le workflow de publication GHCR utilise `Docker/Dockerfile.publish` et nécessite Internet. Il est séparé du build hors ligne utilisé pour les essais.
