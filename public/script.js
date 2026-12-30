const $ = (id) => document.getElementById(id);
let timerId;

async function refreshStatus() {
  try {
    const response = await fetch('/api/status');
    const data = await response.json();
    $('dot').style.background = data.whatsapp.connected ? '#20c879' : '#e4ad45';
    $('statusText').textContent = data.whatsapp.connected ? 'WhatsApp connecté' : 'En attente de connexion WhatsApp';
  } catch {
    $('statusText').textContent = 'Serveur inaccessible';
  }
}
refreshStatus();
setInterval(refreshStatus, 4000);

$('generate').addEventListener('click', async () => {
  clearInterval(timerId);
  $('message').textContent = '';
  $('result').classList.add('hidden');
  $('generate').disabled = true;
  try {
    const response = await fetch('/api/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-pairing-secret': $('secret').value },
      body: JSON.stringify({ phone: $('phone').value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Erreur inconnue');
    $('code').textContent = data.code;
    $('result').classList.remove('hidden');
    let remaining = 60;
    $('timer').textContent = `Expire dans ${remaining} secondes (affichage du site)`;
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timerId);
        $('code').textContent = 'EXPIRÉ';
        $('timer').textContent = 'Le code n’est plus affiché. Génère-en un nouveau si nécessaire.';
      } else {
        $('timer').textContent = `Expire dans ${remaining} secondes (affichage du site)`;
      }
    }, 1000);
  } catch (error) {
    $('message').textContent = error.message;
  } finally {
    $('generate').disabled = false;
  }
});
