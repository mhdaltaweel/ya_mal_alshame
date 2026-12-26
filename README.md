# Yamal AlShame

Restaurant online ordering system built with React and Node.js/Express.

**🔗 Voir le site : [ya-mal-alshame.vercel.app/](https://ya-mal-alshame.vercel.app/)**

## Comptes de démonstration

Ce site est une démo.

Merci d'utiliser un faux nom, un faux téléphone et une fausse adresse.

Les paiements PayPal sont en mode test (sandbox).

| Rôle       | Email                       | Mot de passe |
|------------|-----------------------------|--------------|
| Client     | client.demo@example.com     | 123456789    |
| Admin      | admin.demo@example.com      | 123456789    |
| SuperAdmin | superadmin.demo@example.com | 123456789    |

Le premier chargement peut prendre environ une minute (hébergement gratuit).

### Tester « Mot de passe oublié »

Cette fonctionnalité envoie un vrai email. Elle ne marche pas avec les comptes
de démonstration, car leurs adresses sont fictives.

Pour la tester, créez un compte avec une adresse email à laquelle vous avez accès,
de préférence une adresse temporaire : les comptes admin de démonstration étant
publics, les autres visiteurs peuvent voir les adresses inscrites.

Le lien reçu est valable 30 minutes. Pensez à vérifier vos spams.


## Fonctionnalités

### Client
- Inscription, connexion et mot de passe oublié par email
- Menu par catégories et recherche de produits
- Panier : ajouter, modifier les quantités, supprimer
- Commande et paiement PayPal (sandbox)
- Historique, détails et annulation de ses commandes

### Admin
- Tableau de bord avec statistiques
- Notifications en temps réel à chaque nouvelle commande
- Gestion des commandes : accepter, mettre en livraison, annuler
- Consultation des produits et changement de leur disponibilité

### SuperAdmin
Tout ce que fait l'Admin, avec en plus :
- Création et modification des produits, prix et promotions
- Rapports de ventes par jour, semaine, mois, date précise ou période personnalisée
- Export des rapports en **PDF** : résumé, répartition par type de commande, évolution journalière et top 10 des produits
- Export des rapports en **Excel** : feuilles séparées pour le résumé, les top produits, l'évolution et la liste des commandes
- Consultation des clients et de leurs commandes

### Tester les notifications en temps réel
1. Connectez-vous en Admin ou SuperAdmin dans un navigateur.
2. Connectez-vous en Client dans une fenêtre privée et passez une commande.
3. La notification apparaît côté admin, sans recharger la page.

## Technologies
React 19, Node.js, Express 5, MySQL / TiDB, JWT, SSE, PayPal, Brevo.
Hébergement : Vercel (frontend) et Render (backend).

**Backend**: `cd backend && npm run dev` | **Frontend**: `cd frontend && npm start`

**Development Commands**

**Backend (Node.js/Express)**
```bash
cd backend
npm install                  # Install dependencies
npm install pdfkit exceljs
npm install @microsoft/fetch-event-source
npm run dev                 # Start development server with nodemon (port 5000)
npm install express-rate-limit  # middleware pour limiter le nombre de requêtes
npm start                   # Start production server
```

**Frontend (React)**
```bash
cd frontend
npm install                  # Install dependencies
npm install @microsoft/fetch-event-source
npm start                   # Start development server (port 3000)
npm run build               # Build for production
npm test                    # Run tests
```

**Database**
```bash
# Import the database schema
mysql -u root -p < backend/database.sql

# copier les données de ma base locale
mysqldump -u root -p --no-create-info --complete-insert ya_mal_alshame > data.sql

# Connect to MySQL and use the database
mysql -u root -p
USE ya_mal_alshame;
```


## Configuration

Créer `backend/.env` :

```
DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT
PORT, NODE_ENV, CLIENT_URL
JWT_SECRET, JWT_EXPIRE
MAILTRAP_HOST, MAILTRAP_PORT, MAILTRAP_USER, MAILTRAP_PASSWORD
TAP_SECRET_KEY, TAP_PUBLIC_KEY, TAP_WEBHOOK_SECRET, TAP_API_URL
```


**Starting Development Environment**
```bash
# Terminal 1 - Start backend
cd backend
npm run dev


# Terminal 2 - Start frontend
cd frontend
npm start
```