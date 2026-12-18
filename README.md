# TP Redis - Express & MongoDB

API Express qui récupère des produits depuis DummyJSON, les stocke dans MongoDB, et utilise Redis comme cache pour optimiser les requêtes.

## Prérequis
- Node.js
- Docker (ou instances locales de MongoDB et Redis)

## Installation et lancement

1. Lancer MongoDB et Redis avec Docker :
   ```bash
   docker run -d -p 27017:27017 --name my-mongo mongo
   docker run -d -p 6379:6379 --name my-redis redis
   ```

2. Installer les dépendances :
   ```bash
   npm install
   ```

3. Lancer le serveur :
   ```bash
   node index.js
   ```

## Endpoints

- `GET /seed/products` : Récupère les produits depuis `dummyjson.com` et les insère dans MongoDB s'ils n'existent pas encore.
- `GET /products?limit=10&skip=0` : Récupère les produits paginés. La réponse inclut les champs `cache` (`HIT` ou `MISS`) et `duration`.