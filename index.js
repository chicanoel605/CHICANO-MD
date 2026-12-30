import express from 'express';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { startWhatsApp, getWhatsAppStatus, requestPairingCode } from './lib/whatsapp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

let displayedCode = null;
let displayExpiresAt = 0;
let pairingBusy = false;

function authorized(req) {
  const supplied = req.get('x-pairing-secret') || req.body?.secret || '';
  return Boolean(config.pairingSecret) && supplied === config.pairingSecret;
}

app.get('/api/status', (_req, res) => {
  const now = Date.now();
  if (displayedCode && now >= displayExpiresAt) displayedCode = null;
  res.json({
    bot: config.botName,
    whatsapp: getWhatsAppStatus(),
    pairingCode: displayedCode,
    expiresIn: displayedCode ? Math.max(0, Math.ceil((displayExpiresAt - now) / 1000)) : 0
  });
});

app.post('/api/pair', async (req, res) => {
  if (!authorized(req)) return res.status(401).json({ error: 'Clé d’accès incorrecte.' });
  if (pairingBusy) return res.status(429).json({ error: 'Une demande est déjà en cours.' });

  const phone = String(req.body?.phone || '').replace(/[\s+()-]/g, '');
  if (!/^\d{10,15}$/.test(phone)) {
    return res.status(400).json({ error: 'Entre le numéro au format international, chiffres uniquement (ex. 2250700000000).' });
  }

  if (getWhatsAppStatus().connected) {
    return res.status(409).json({ error: 'WhatsApp est déjà connecté.' });
  }

  pairingBusy = true;
  displayedCode = null;
  try {
    const code = await requestPairingCode(phone);
    displayedCode = code;
    displayExpiresAt = Date.now() + config.pairingDisplayTtlMs;
    setTimeout(() => {
      if (Date.now() >= displayExpiresAt) displayedCode = null;
    }, config.pairingDisplayTtlMs + 100);
    res.json({ code, expiresIn: 60, message: 'Code généré. Saisis-le rapidement dans WhatsApp.' });
  } catch (error) {
    console.error('Pairing error:', error?.message || error);
    res.status(500).json({ error: 'Impossible de générer le code. Vérifie les logs du serveur et réessaie.' });
  } finally {
    pairingBusy = false;
  }
});

app.get('/health', (_req, res) => res.status(200).send('ok'));

await mkdir(config.authDir, { recursive: true });
await startWhatsApp();

app.listen(config.port, '0.0.0.0', () => {
  console.log(`${config.botName} écoute sur le port ${config.port}`);
});
