export const config = {
  botName: process.env.BOT_NAME || 'CHICANO-MD',
  prefix: process.env.PREFIX || '.',
  ownerName: process.env.OWNER_NAME || 'CHICANO',
  port: Number(process.env.PORT || 3000),
  authDir: process.env.AUTH_DIR || './sessions',
  pairingSecret: process.env.PAIRING_SECRET || '',
  pairingDisplayTtlMs: 60_000
};
