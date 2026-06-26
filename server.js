const express = require('express');
const app = express();
app.use(express.json());

// Ta clé API Anthropic — remplace cette valeur
const ANTHROPIC_API_KEY = 'sk-ant-REMPLACE_PAR_TA_CLÉ_API';

// Optionnel : personnalise le comportement de Claude ici
const SYSTEM_PROMPT = `Tu es un assistant intégré dans un jeu Roblox. 
Tu réponds de façon courte et adaptée à un joueur de jeu vidéo. 
Réponds toujours en français, sois sympa et concis.`;

app.post('/chat', async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Le champ "message" est requis.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001', // Modèle rapide et économique
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: message }]
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error('Erreur Anthropic:', data.error);
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.content[0].text;
    res.json({ reply });

  } catch (err) {
    console.error('Erreur serveur:', err);
    res.status(500).json({ error: 'Erreur interne du serveur.' });
  }
});

// Route de test pour vérifier que le serveur tourne
app.get('/', (req, res) => {
  res.send('✅ Proxy Claude-Roblox opérationnel !');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
