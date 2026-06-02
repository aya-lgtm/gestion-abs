const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'gestion_absences'
});

db.connect((err) => {
  if (err) console.error('Erreur DB:', err);
  else console.log('✅ Base de données MySQL connectée');
});