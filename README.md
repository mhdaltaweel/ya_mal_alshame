# Yamal AlShame

Restaurant online ordering system built with React and Node.js/Express.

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