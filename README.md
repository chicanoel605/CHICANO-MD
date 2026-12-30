# CHICANO-MD

Bot WhatsApp personnel basé sur Baileys, avec une petite page de pairing protégée par une clé d'accès.

## Important
- Baileys est une bibliothèque non officielle et n'est pas affiliée à WhatsApp. Utilise-la conformément aux conditions de WhatsApp.
- Le compte à rebours de 60 secondes masque le code sur cette page. Il ne révoque pas le code côté WhatsApp : sa validité réelle dépend de WhatsApp.
- N'utilise le jumelage que pour ton propre compte. Ne partage jamais le code ni le dossier de session.
- Le dossier de session contient des identifiants sensibles. Ne le publie jamais sur GitHub.
- Cette version est un bot à compte unique et une base de départ, pas une plateforme multi-utilisateur.

## Lancer en local
1. Node.js 20 ou supérieur.
2. `npm install`
3. Copie `.env.example` vers `.env`, puis définis `PAIRING_SECRET` avec une longue valeur aléatoire.
4. `npm start`
5. Ouvre `http://localhost:3000`.

## Déploiement Railway
1. Envoie le contenu de ce dépôt sur GitHub (dépôt privé recommandé).
2. Sur Railway, crée un projet puis choisis **Deploy from GitHub Repo** et sélectionne ce dépôt.
3. Dans les variables du service, ajoute :
   - `BOT_NAME=CHICANO-MD`
   - `PREFIX=.`
   - `OWNER_NAME=CHICANO`
   - `PAIRING_SECRET=` une longue clé secrète personnelle
   - `AUTH_DIR=/data/auth`
4. Ajoute un Volume au service et règle son mount path sur `/data`. La session sera conservée dans `/data/auth`.
5. Génère un domaine public dans les paramètres réseau du service.
6. Attends que le déploiement soit indiqué comme actif, puis ouvre le domaine HTTPS.
7. Sur la page, saisis la même valeur que `PAIRING_SECRET` et ton numéro au format international, chiffres uniquement.
8. Dans WhatsApp sur ton téléphone : **Paramètres → Appareils connectés → Connecter un appareil → Connecter avec un numéro de téléphone**. Saisis le code affiché.

## Commandes
- `.menu`
- `.ping`
- `.alive`
- `.owner`
- `.runtime`

## Sécurité et coûts
- Garde le dépôt privé et n'ajoute jamais `/sessions`, `/data/auth` ou `.env` au dépôt.
- Ne partage pas la clé de pairing ni le code WhatsApp.
- Railway peut facturer selon le plan et l'utilisation. Vérifie les tarifs et limites avant d'activer un service en continu.
