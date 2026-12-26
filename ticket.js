const guestElement = (id) => document.getElementById(id);
window.addEventListener('hashchange', () => location.reload());
// Load the local soundtrack only after opening the invitation. A missing track
// must not prevent the recipient from seeing the tickets.
let music;
async function showReceivedGift(data) {
    music ??= new Promise(resolve => {
        const script = document.createElement('script');
        script.onload = script.onerror = () => resolve();
        script.src = 'music.js';
        document.head.append(script);
    });
    await music;
    document.documentElement.lang = data[8] ?? 'en';
    const frame = guestElement('player').querySelector('iframe');
    frame.onload = () => {
        guestElement('gate').hidden = true;
        guestElement('player').hidden = false;
    };
    frame.srcdoc = surprisePage(data);
}
// A protected invitation reveals its card language only after unlocking.
const swedishBrowser = navigator.language.toLowerCase().startsWith('sv');
if (swedishBrowser) {
    document.documentElement.lang = 'sv';
    document.title = 'En överraskning till dig';
    guestElement('gate').querySelector('h1').textContent = 'En överraskning till dig.';
    guestElement('unlockPass').labels[0].firstChild.textContent = 'Lösenfras';
    guestElement('unlock').textContent = 'Öppna kuvertet';
}
async function receive() {
    if (location.hash.startsWith('#gift=')) {
        try {
            await showReceivedGift(decodeGift(location.hash.slice(6)));
        }
        catch {
            invitationUnavailable();
        }
        return;
    }
    if (!location.hash.startsWith('#v2='))
        return invitationUnavailable();
    const token = location.hash.slice(4);
    try {
        const { mode, id, body } = envelopeCrypto.parse(token);
        const reveal = async (password) => {
            // Re-check the server on each attempt so an already revoked link cannot
            // be opened from an earlier password prompt.
            const remote = body ? undefined : (await api({ action: 'read', id })).body;
            const data = await envelopeCrypto.open(token, password, remote);
            guestElement('unlockPass').value = '';
            await showReceivedGift(data);
        };
        if (mode === 's')
            return await reveal(null);
        guestElement('gateMsg').textContent = swedishBrowser ? 'Ange lösenfrasen du fick av avsändaren. Använd aldrig lösenordet till ditt konto.' : 'Enter the passphrase shared by the sender. Never enter an account password here.';
        guestElement('gate').hidden = false;
        guestElement('lock').hidden = false;
        guestElement('unlockPass').focus();
        guestElement('unlockPass').onkeydown = e => { if (e.key === 'Enter')
            guestElement('unlock').click(); };
        guestElement('unlock').onclick = async () => {
            guestElement('unlock').disabled = true;
            try {
                await reveal(guestElement('unlockPass').value);
            }
            catch {
                guestElement('gateMsg').textContent = swedishBrowser ? 'Kontrollera lösenfrasen. Länken kan också ha gått ut eller återkallats.' : 'Check your passphrase. The link may also have expired or been revoked.';
            }
            finally {
                guestElement('unlock').disabled = false;
            }
        };
    }
    catch {
        invitationUnavailable();
    }
}
function invitationUnavailable() {
    guestElement('gate').hidden = false;
    guestElement('gateMsg').textContent = swedishBrowser ? 'Inbjudan är ofullständig eller har gått ut. Be avsändaren om en ny länk.' : 'This invitation is incomplete, expired or unavailable. Ask the sender for a new link.';
}
receive();
