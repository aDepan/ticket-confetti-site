// Each saved surprise is a snapshot. Later edits create a new version.
const activities = ['Draft', 'Link copied', 'QR exported', 'HTML exported', 'Sent'];
function validateRecord(row) {
    const { id, data, log } = row;
    if (typeof id !== 'string' || !/^[-a-f0-9]{36}$/.test(id) || !Array.isArray(log) || !log.length)
        throw Error();
    if (!Array.isArray(data) || (![6, 7].includes(data.length) && !(data.length === 8 && Object.hasOwn(occasions, data[0])) && !(data.length === 9 && (data[7] === null || Object.hasOwn(occasions, data[0])))) || JSON.stringify(data).length > 1536 || log.length > 10000)
        throw Error();
    const checked = decodeGift(encodeGift(data));
    return { id, data: checked, log: log.map(({ action, at }) => {
            if (!activities.includes(action) || !Number.isSafeInteger(at) || at < 0 || at > 8640000000000000)
                throw Error();
            return { action, at };
        }) };
}
function stateOf(row) {
    return row.log.some(e => e.action === 'Sent') ? 'Sent' : row.log.at(-1).action === 'Draft' ? 'Draft' : 'Prepared';
}
function openVault() {
    return new Promise((ok, fail) => {
        const req = indexedDB.open('ticket-confetti-v1', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('gifts', { keyPath: 'id' });
        req.onsuccess = () => ok(req.result);
        req.onerror = req.onblocked = () => fail(Error('Storage unavailable'));
    });
}
let db, rows = [], editing = null, sharing = null;
async function transaction(work, write = false) {
    const connection = await (db ??= openVault());
    return new Promise((ok, fail) => {
        const tx = connection.transaction('gifts', write ? 'readwrite' : 'readonly');
        const result = work(tx.objectStore('gifts'));
        tx.oncomplete = () => ok(result && result.result);
        tx.onabort = () => fail(tx.error);
    });
}
function makeId() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    const id = Array.from(b, v => v.toString(16).padStart(2, '0')).join('');
    return [id.slice(0, 8), id.slice(8, 12), id.slice(12, 16), id.slice(16, 20), id.slice(20)].join('-');
}
function snapshot(forRecipient = false) {
    if (!value('title')) {
        $('title').focus();
        return;
    }
    if (tickets().length > 12) {
        alert(ui('Use up to 12 tickets.'));
        return;
    }
    const data = [theme, isInvite() ? 1 : tickets().length, value('title'), value('venue'), value('date'), value('time'), value('greeting')];
    if (isInvite()) {
        const message = value('inviteMessage').replaceAll('\r\n', '\n');
        if (message)
            data.push(message);
    }
    if (forRecipient && !isInvite() && $('includeSeats').checked) {
        const seating = tickets().map(({ section, row, seat }) => [section, row, seat]);
        if (seating.some(entry => entry.some(Boolean)))
            data.push(seating);
    }
    if (isSwedish()) {
        if (data.length === 7)
            data.push(null);
        data.push('sv');
    }
    if (data.length === 7 && !data[6])
        data.pop(); // Keep the original format for default greetings.
    return data;
}
function same(row, data) { return row && JSON.stringify(row.data) === JSON.stringify(data); }
async function storeEvent(id, data, action) {
    const entry = validateRecord({ id, data, log: [{ action, at: Date.now() }] });
    await transaction(store => {
        const read = store.get(id);
        read.onsuccess = () => {
            const old = read.result;
            if (old && (!same(old, data) || action === 'Draft'))
                return;
            if (old)
                entry.log.unshift(...old.log.slice(-9999));
            store.put(entry);
        };
    }, true);
    await refresh();
}
async function recordAction(action, active = sharing, data = gift) {
    try {
        const saved = data.slice();
        if (!Object.hasOwn(occasions, data[0])) {
            if (data[8] === 'sv')
                saved[7] = null;
            else if (data.length === 8)
                saved.pop();
        }
        await storeEvent(active, saved, action);
        if (active === sharing)
            $('markStatus').textContent = action === 'Sent' ? ui('Marked as sent.') : ui('Saved to My surprises.');
    }
    catch {
        $('markStatus').textContent = ui('History unavailable. Please keep a separate copy.');
    }
}
function selectView(vault) {
    $('vault').hidden = !vault;
    $('builder').hidden = vault;
    $('buildTab').setAttribute('aria-pressed', String(!vault));
    $('vaultTab').setAttribute('aria-pressed', String(vault));
    window.scrollTo(0, 0);
}
function start(data) {
    for (const key of modeFields)
        $(key).value = '';
    $('note').value = '';
    replaceRows([{}]);
    modes[0] = { theme: 'Mello' };
    modes[1] = { theme: 'Fika', title: occasions.Fika };
    chooseTheme(data?.[0] || theme, !!data);
    editing = null;
    if (data) {
        $('cardLanguage').value = data[8] ?? 'en';
        const [design, n, ...details] = data;
        publicFields.forEach((key, i) => $(key).value = String(details[i] ?? ''));
        replaceRows(Array.from({ length: n }, () => ({})));
        $('inviteMessage').value = Object.hasOwn(occasions, design) ? data[7] ?? (isSwedish() ? swedishMessages : invitationMessages)[design] : '';
        chooseTheme(design, true);
    }
    $('clear').textContent = ui('Clear all');
    $('status').textContent = data ? ui('Editing a copy. The original will stay in your library.') : isInvite() ? ui('Enter a meeting place and time.') : ui('Import a booking or enter your event.');
    $('saved').textContent = ui('Only event details, greeting, count and style are saved.');
    selectView(false);
    render();
    $('title').focus();
}
function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}
function drawCards() {
    const q = value('search').toLowerCase(), filter = value('filter');
    const cards = $('cards');
    cards.replaceChildren();
    const visible = rows.filter(r => (!filter || stateOf(r) === filter) && r.data.join(' ').toLowerCase().includes(q));
    $('vaultStatus').textContent = visible.length ? '' : rows.length ? 'No matching surprises.' : 'Save a draft or export an envelope to start your collection.';
    for (const row of visible) {
        const [design, n, title, venue, date, time] = row.data;
        const card = element('article', ''), banner = element('div', '');
        const [bg, ink, a, b, c] = themes[design];
        banner.className = 'banner';
        banner.style.background = `linear-gradient(115deg, ${bg} 40%, color-mix(in srgb, ${bg} 80%, ${a}), color-mix(in srgb, ${bg} 76%, ${b}), color-mix(in srgb, ${bg} 70%, ${c}))`;
        banner.style.color = ink;
        banner.append(element('b', '✦  ' + ui(design)), element('span', ui(stateOf(row))));
        card.append(banner, element('h2', title), element('p', [venue, date, time].filter(Boolean).join(' · ')));
        const details = element('details', '');
        const latest = row.log.at(-1);
        details.append(element('summary', (Object.hasOwn(occasions, design) ? ui('Invitation') : ticketLabel(n)) + ' · ' + ui(latest.action) + ' · ' + new Date(latest.at).toLocaleDateString()));
        for (const item of [...row.log].reverse())
            details.append(element('small', ui(item.action) + ' · ' + new Date(item.at).toLocaleString()));
        card.append(details);
        const controls = element('div', '');
        controls.className = 'tools';
        function button(label, fn) {
            const b = element('button', label);
            b.onclick = fn;
            controls.append(b);
        }
        button(ui('Preview'), () => showGift(row.data, true));
        button(ui('Edit copy'), () => start(row.data));
        button(ui('Share'), () => { sharing = row.id; openOptions(row.data); });
        button(ui('Delete'), async () => {
            if (!confirm(ui('Remove this saved surprise? Existing links and downloaded files will still work.')))
                return;
            try {
                await transaction(store => store.delete(row.id), true);
                if (editing?.id === row.id)
                    editing = null;
                await refresh();
            }
            catch {
                $('vaultStatus').textContent = ui('Could not remove the saved surprise.');
            }
        });
        card.append(controls);
        cards.append(card);
    }
}
async function refresh() {
    rows = (await transaction(store => store.getAll())).map(validateRecord).sort((a, b) => b.log.at(-1).at - a.log.at(-1).at);
    $('total').textContent = String(rows.length);
    $('backup').disabled = !rows.length;
    drawCards();
}
function unavailable() {
    $('vaultStatus').textContent = ui('Browser storage unavailable. Try opening the site in a regular browser window.');
    $('saved').textContent = ui('Saving unavailable. You can still download an envelope.');
}
$('draft').onclick = async () => {
    const data = snapshot();
    if (!data)
        return;
    if (!same(editing, data))
        editing = { id: makeId(), data };
    try {
        await storeEvent(editing.id, data, 'Draft');
        $('saved').textContent = isInvite() ? ui('Invitation saved to My surprises.') : ui('Saved to My surprises. Files, seats and notes excluded.');
    }
    catch {
        unavailable();
    }
};
$('share').onclick = () => {
    const data = snapshot();
    if (!data)
        return;
    if (!same(editing, data))
        editing = { id: makeId(), data };
    sharing = editing.id;
    openOptions(snapshot(true));
};
$('mark').onclick = () => recordAction('Sent');
$('tryGift').onclick = () => { const data = snapshot(true); if (data)
    showGift(data, true); };
$('newGift').onclick = () => start();
$('buildTab').onclick = () => selectView(false);
$('vaultTab').onclick = () => { selectView(true); showControls(); refresh().catch(unavailable); };
$('search').oninput = $('filter').onchange = drawCards;
$('backup').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, rows })], { type: 'application/json' }));
    a.download = 'my-surprises.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
$('restore').onclick = () => $('importData').click();
$('importData').onchange = async (e) => {
    const fileInput = e.currentTarget;
    const file = fileInput.files[0];
    if (!file)
        return;
    try {
        if (file.size > 10000000)
            throw Error();
        const data = JSON.parse(await file.text());
        if (data.version !== 1 || !Array.isArray(data.rows) || data.rows.length > 5000)
            throw Error();
        const checked = data.rows.map(validateRecord);
        const existing = new Set(rows.map(r => r.id));
        const fresh = checked.filter(r => !existing.has(r.id));
        await transaction(store => { for (const r of fresh)
            store.add(r); }, true);
        await refresh();
        $('vaultStatus').textContent = uiSwedish() ? 'Återställda överraskningar: ' + fresh.length + '. Befintliga överraskningar har behållits.' : 'Restored ' + fresh.length + ' surprises. Existing records kept.';
    }
    catch {
        $('vaultStatus').textContent = ui('Could not restore. Check your backup file and available storage.');
    }
    finally {
        fileInput.value = '';
    }
};
if (!/^#(v2|gift)=/.test(location.hash))
    refresh().catch(unavailable);
