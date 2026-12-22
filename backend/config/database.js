const mysql = require('mysql2');

// Créer un pool de connexions
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  ssl: process.env.DB_HOST === 'localhost' ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  queueLimit: 0
});

// Convertir le pool en promesses
const promisePool = pool.promise();

// Tester la connexion
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Erreur de connexion à MySQL:', err.message);
    return;
  }
  console.log('Connecté à MySQL avec succès!');
  connection.release();
});

module.exports = promisePool;