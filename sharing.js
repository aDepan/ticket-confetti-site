// This database stores link controls and timestamps, never invitation contents.
function openShareStorage() {
    return new Promise((ok, fail) => {
        const req = indexedDB.open('ticket-confetti-controls', 2);
        req.onupgradeneeded = event => {
            if (event.oldVersion === 0)
                req.result.createObjectStore('controls', { keyPath: 'id' });
            req.result.createObjectStore('rateLimit');
        };
        req.onsuccess = () => ok(req.result);
        req.onerror = req.onblocked = () => fail(Error());
    });
}
async function controls(run, write = false) {
    const connection = await openShareStorage();
    try {
        return await new Promise((ok, fail) => {
            const tx = connection.transaction('controls', write ? 'readwrite' : 'readonly');
            const result = run(tx.objectStore('controls'));
            tx.oncomplete = () => ok(result.result);
            tx.onabort = () => fail(tx.error);
        });
    }
    finally {
        connection.close();
    }
}
async function showControls() {
    if (!service)
        return;
    try {
        const list = await controls(s => s.getAll());
        $('links').replaceChildren();
        $('manage').hidden = true;
        for (const entry of list) {
            if (entry.service !== service)
                continue;
            $('manage').hidden = false;
            const line = element('div', ''), btn = element('button', 'Revoke');
            line.append(element('span', entry.id.slice(0, 8) + ' · ' + ui('expires') + ' ' + new Date(entry.until).toLocaleString()), btn);
            btn.onclick = async () => {
                if (!confirm(ui('Revoke this link permanently?')))
                    return;
                btn.disabled = true;
                try {
                    await api({ action: 'revoke', id: entry.id });
                    await controls(s => s.delete(entry.id), true);
                    line.textContent = ui('Revoked.');
                }
                catch {
                    btn.disabled = false;
                    btn.textContent = ui('Retry revocation');
                }
            };
            $('links').append(line);
        }
    }
    catch {
        $('manage').hidden = false;
        $('links').textContent = ui('Management storage unavailable.');
    }
}
async function reserveLocalLink() {
    const connection = await openShareStorage();
    try {
        return await new Promise((resolve, reject) => {
            const transaction = connection.transaction('rateLimit', 'readwrite');
            const store = transaction.objectStore('rateLimit');
            const read = store.get('links');
            let retryIn = 0;
            read.onsuccess = () => {
                const now = Date.now();
                const recent = (read.result ?? []).filter((time) => time > now - 60_000);
                if (recent.length >= 2) {
                    retryIn = Math.ceil((recent[0] + 60_000 - now) / 1000);
                    return;
                }
                store.put([...recent, now], 'links');
            };
            transaction.oncomplete = () => resolve(retryIn);
            transaction.onabort = () => reject(transaction.error);
        });
    }
    finally {
        connection.close();
    }
}
let generation = 0;
function clearLink() {
    generation++;
    $('generated').hidden = true;
    $('url').value = '';
    $('generate').removeAttribute('aria-busy');
    $('feedback').textContent = '';
}
function updateMode() {
    clearLink();
    const protectedLink = $('access').value === 'p';
    $('passLabel').hidden = !protectedLink;
    $('passHint').textContent = protectedLink ? ui('Share the passphrase separately. Use several random words. We cannot recover it.') : ui('Anyone with this link can open and forward your invitation.');
    $('pass').value = '';
}
function prepareShare() {
    $('settings').disabled = false;
    $('access').value = 'p';
    $('days').value = '30';
    updateMode();
    $('expiryLabel').hidden = !service;
    $('retention').textContent = service ? ui('Encrypted here and stored in Firebase. Revoke in My surprises on this browser. Clearing site data removes your controls.') : ui('Self-contained link. No expiration or revocation.');
    if (location.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
        $('settings').disabled = true;
        $('feedback').textContent = ui('Use the HTTPS site to create encrypted links.');
    }
}
$('options').addEventListener('close', () => { clearLink(); $('pass').value = ''; });
$('access').onchange = updateMode;
$('days').onchange = $('pass').oninput = clearLink;
$('generate').onclick = async () => {
    clearLink();
    const run = generation;
    const data = gift;
    const pass = $('access').value === 'p' ? $('pass').value : null;
    if (pass !== null && pass.trim().length < 12) {
        $('feedback').textContent = ui('Choose a passphrase with at least 12 characters.');
        $('pass').focus();
        return;
    }
    $('settings').disabled = true;
    $('generate').setAttribute('aria-busy', 'true');
    $('feedback').textContent = ui('Creating your link…');
    try {
        const { token, id, body } = await envelopeCrypto.seal(data, pass);
        if (run !== generation)
            return;
        let suffix = token + '.' + body;
        let status = ui('Keep the link private.');
        if (service) {
            const days = Number($('days').value);
            const entry = { id, service, until: Date.now() + days * 86400000 };
            await controls(s => s.put(entry), true);
            let created;
            try {
                created = await api({ action: 'create', id, body, days });
            }
            catch (err) {
                if (err.code === 'permission-denied')
                    await controls(s => s.delete(id), true);
                throw err;
            }
            const { expires } = created;
            if (!Number.isFinite(Date.parse(expires)))
                throw Error();
            suffix = token;
            status = ui('Link') + ' ' + id.slice(0, 8) + ' · ' + ui('expires') + ' ' + new Date(expires).toLocaleString();
            await controls(s => s.put({ ...entry, until: Date.parse(expires) }), true);
            if (!$('vault').hidden)
                await showControls();
        }
        if (run !== generation)
            return;
        if (!service) {
            const retryIn = await reserveLocalLink();
            if (run !== generation)
                return;
            if (retryIn) {
                $('feedback').textContent = uiSwedish() ? 'Försök igen om ' + retryIn + (retryIn === 1 ? ' sekund.' : ' sekunder.') : 'Try again in ' + retryIn + (retryIn === 1 ? ' second.' : ' seconds.');
                return;
            }
        }
        const url = new URL('ticket.html', location.href).href + '#v2=' + suffix;
        $('url').value = url;
        $('generated').hidden = false;
        $('pass').value = '';
        $('feedback').textContent = (location.protocol !== 'https:' ? ui('Local test only.') + ' ' : '') + status + (pass === null ? ' ' + ui('Anyone with the link can open it.') : ' ' + ui('Send the passphrase separately.'));
        $('generated').scrollIntoView({ block: 'nearest' });
    }
    catch (error) {
        if (run !== generation)
            return;
        $('feedback').textContent = error instanceof Error && error.message === 'invitation-rate-limit'
            ? ui('Try again in a moment.')
            : ui('Could not create a link. Check your connection and allow browser storage.');
    }
    finally {
        if (run === generation) {
            $('generate').removeAttribute('aria-busy');
            $('settings').disabled = false;
        }
    }
};
