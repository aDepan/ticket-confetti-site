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
    const frame = guestElement('player').querySelector('iframe');
    frame.onload = () => {
        guestElement('gate').hidden = true;
        guestElement('player').hidden = false;
    };
    frame.srcdoc = surprisePage(data);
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
        guestElement('gateMsg').textContent = 'Enter the passphrase shared by the sender. Never enter an account password here.';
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
                guestElement('gateMsg').textContent = 'Check your passphrase. The link may also have expired or been revoked.';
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
    guestElement('gateMsg').textContent = 'This invitation is incomplete, expired or unavailable. Ask the sender for a new link.';
}
receive();
