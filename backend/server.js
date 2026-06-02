// backend/server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const emailRoutes = require('./routes/emails'); 

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// 💡 Suppression de l'envoi statique de l'ancien frontend (Annuaire) 
// pour éviter d'ouvrir le mauvais site sur le port 3000.
// 💡 Suppression de la route /students qui utilisait du code SQLite obsolète (db.all).

// Vos vraies Routes pour le projet HEM Gestion des Absences
app.use('/api', emailRoutes); 

app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});