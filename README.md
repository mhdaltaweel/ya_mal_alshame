# Yamal AlShame

Restaurant online ordering system built with React and Node.js/Express.

**Backend**: `cd backend && npm run dev` | **Frontend**: `cd frontend && npm start`

**Development Commands**

**Backend (Node.js/Express)**
```bash
cd backend
npm install                  # Install dependencies
npm install pdfkit exceljs
npm run dev                 # Start development server with nodemon (port 5000)
npm start                   # Start production server
```

**Frontend (React)**
```bash
cd frontend
npm install                  # Install dependencies
npm start                   # Start development server (port 3000)
npm run build               # Build for production
npm test                    # Run tests
```

**Database**
```bash
# Import the database schema
mysql -u root -p < backend/database.sql

# Connect to MySQL and use the database
mysql -u root -p
USE ya_mal_alshame;
```

**Common Development Workflows**

**Starting Development Environment**
```bash
# Terminal 1 - Start backend
cd backend
npm run dev


# Terminal 2 - Start frontend
cd frontend
npm start
```