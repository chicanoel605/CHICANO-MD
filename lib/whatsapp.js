import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';
import pino from 'pino';
import { config } from '../config.js';

let sock;
let connected = false;
let connecting = false;

export function getWhatsAppStatus() {
  return { connected, connecting };
}

export async function requestPairingCode(phone) {
  if (!sock) throw new Error('WhatsApp n’est pas encore initialisé.');
  if (sock.authState?.creds?.registered) throw new Error('Un compte est déjà enregistré.');
  return await sock.requestPairingCode(phone);
}

async function handleMessage(message) {
  if (!message.message || message.key.fromMe) return;
  const jid = message.key.remoteJid;
  if (!jid || jid === 'status@broadcast') return;

  const content = message.message.conversation
    || message.message.extendedTextMessage?.text
    || message.message.imageMessage?.caption
    || '';
  const text = content.trim();
  if (!text.startsWith(config.prefix)) return;

  const [command] = text.slice(config.prefix.length).trim().toLowerCase().split(/\s+/);
  let reply;

  switch (command) {
    case 'menu':
      reply = `╭─「 ${config.botName} 」\n│ ${config.prefix}menu - Afficher ce menu\n│ ${config.prefix}ping - Tester le bot\n│ ${config.prefix}alive - État du bot\n│ ${config.prefix}owner - Propriétaire\n│ ${config.prefix}runtime - Temps de fonctionnement\n╰────────────`;
      break;
    case 'ping':
      reply = 'Pong! 🏓 CHICANO-MD est actif.';
      break;
    case 'alive':
      reply = `✅ ${config.botName} est en ligne.`;
      break;
    case 'owner':
      reply = `Propriétaire : ${config.ownerName}`;
      break;
    case 'runtime': {
      const seconds = Math.floor(process.uptime());
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      reply = `⏱️ Fonctionne depuis ${h}h ${m}m ${s}s.`;
      break;
    }
    default:
      return;
  }

  await sock.sendMessage(jid, { text: reply }, { quoted: message });
}

export async function startWhatsApp() {
  if (connecting) return;
  connecting = true;

  const { state, saveCreds } = await useMultiFileAuthState(config.authDir);
  sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['CHICANO-MD', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const message of messages) {
      try { await handleMessage(message); }
      catch (error) { console.error('Message handler:', error?.message || error); }
    }
  });

  sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      connected = true;
      connecting = false;
      console.log('WhatsApp connecté.');
    } else if (connection === 'close') {
      connected = false;
      connecting = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        console.log('Connexion interrompue, nouvelle tentative...');
        setTimeout(() => startWhatsApp().catch(console.error), 3000);
      } else {
        console.log('Session déconnectée. Supprime la session uniquement si tu veux refaire le jumelage.');
      }
    }
  });
}
