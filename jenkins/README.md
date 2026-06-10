# CI/CD Jenkins – FutureKawa

Le projet fournit un `Jenkinsfile` à la racine du dépôt. Il industrialise la vérification minimale attendue pour la MSPR : installation, tests, contrôle de syntaxe, typecheck frontend, build frontend, validation Docker Compose et build des images.

## Pipeline livrée

Stages exécutés :

1. `Checkout` : récupération du dépôt Git.
2. `Backend pays - install` : installation des dépendances Node du backend pays.
3. `Backend pays - tests API` : exécution de `npm test`, qui valide les contrats API de création de lot, ingestion de mesure, filtres de consultation et seuils d’alerte.
4. `Backend JS - syntax check` : contrôle `node --check` des sources backend pays et central.
5. `Frontend - install` : installation reproductible avec `npm ci`.
6. `Frontend - typecheck` : contrôle TypeScript sans émission.
7. `Frontend - build` : génération de l’application Web dans `frontend/dist`.
8. `Docker Compose - validation` : validation syntaxique de `docker-compose.yml`.
9. `Docker images - build` : construction des images de démonstration.

Les artefacts archivés sont le `Jenkinsfile`, les documents Markdown, les livrables phase 2 et le build frontend.

## Pré-requis agent Jenkins

- Node.js 20 ou supérieur.
- npm.
- Docker et Docker Compose v2 accessibles par l’utilisateur Jenkins.
- Accès réseau npm lors de la première installation des dépendances.
- Accès au dépôt Git du projet.

## Création du job Jenkins

1. Créer un job de type **Pipeline**.
2. Choisir **Pipeline script from SCM**.
3. Renseigner l’URL du dépôt Git FutureKawa.
4. Laisser le chemin du script à `Jenkinsfile`.
5. Lancer **Build Now**.

## Commande d’exécution locale équivalente

Ces commandes reproduisent les étapes principales de la pipeline sur un poste de démonstration :

```bash
cd backend-pays
npm install
npm test
cd ..

node --check backend-pays/src/apiContracts.js
node --check backend-pays/src/routes/measurements.js
node --check backend-pays/src/routes/lots.js
node --check backend-pays/src/routes/alerts.js
node --check backend-central/src/index.js

cd frontend
npm ci
node node_modules/typescript/bin/tsc --noEmit
npm run build
cd ..

docker compose config
docker compose build
```

## Preuve d’exécution à fournir au jury

Pour la soutenance, conserver :

- une capture du job Jenkins en statut vert ;
- le numéro de build et la date d’exécution ;
- la console montrant `npm test`, `Frontend - build`, `docker compose config` et `docker compose build` en succès ;
- les artefacts archivés par Jenkins.
