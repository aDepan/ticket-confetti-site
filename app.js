const $ = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
const fields = [...document.querySelectorAll('form input:not([type=file]), #greeting')];
const value = (key) => document.getElementById(key).value.trim();
let theme = 'Mello', index = 0;
const maxTickets = 12;
const rowList = $('tickets');
function tickets() {
    return Array.from(rowList.children, row => Object.fromEntries(Array.from(row.querySelectorAll('input'), input => [input.name, input.value.trim()])));
}
function addRow({ section = '', row = '', seat = '' } = {}) {
    const line = document.createElement('div');
    line.className = 'ticketRow';
    const number = document.createElement('span');
    line.append(number);
    for (const [name, v, len] of [['section', section, 12], ['row', row, 8], ['seat', seat, 10]]) {
        const input = document.createElement('input');
        input.name = name;
        input.value = v.slice(0, len);
        input.maxLength = len;
        input.placeholder = '—';
        input.onfocus = () => { index = [...rowList.children].indexOf(line); render(); };
        input.oninput = () => { $('clear').textContent = ui('Clear all'); render(); };
        line.append(input);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.onclick = () => {
        if (rowList.children.length === 1)
            return;
        const i = [...rowList.children].indexOf(line);
        line.remove();
        index = Math.min(i, rowList.children.length - 1);
        refreshRows();
        rowList.children[index].querySelector('[name=seat]').focus();
    };
    line.append(remove);
    rowList.append(line);
}
function refreshRows() {
    const count = rowList.children.length;
    Array.from(rowList.children).forEach((line, i) => {
        line.firstChild.textContent = String(i + 1);
        for (const input of line.querySelectorAll('input'))
            input.setAttribute('aria-label', ui('Ticket') + ' ' + (i + 1) + ' ' + (uiSwedish() ? ui({ section: 'Section', row: 'Row', seat: 'Seat' }[input.name]) : input.name));
        line.lastElementChild.setAttribute('aria-label', ui('Remove ticket') + ' ' + (i + 1));
        line.lastElementChild.disabled = count === 1;
    });
    $('addTicket').disabled = count >= maxTickets;
    $('ticketCount').textContent = count + ' / ' + maxTickets;
    render();
}
function replaceRows(rows) {
    rowList.replaceChildren();
    rows.forEach(addRow);
    index = 0;
    refreshRows();
}
$('addTicket').onclick = () => {
    if (rowList.children.length >= maxTickets)
        return;
    const { section, row } = tickets().at(-1);
    addRow({ section, row });
    index = rowList.children.length - 1;
    refreshRows();
    rowList.lastElementChild.querySelector('[name=seat]').focus();
};
function draw(ticket, guest = 1, design = theme) {
    paintTicket(ctx, design, themes[design], guest, {
        swedish: isSwedish(), title: value('title'), venue: value('venue'), date: value('date'), time: value('time'), note: value('note')
    }, ticket);
}
const isSwedish = () => $('cardLanguage').value === 'sv';
const isInvite = () => Object.hasOwn(occasions, theme);
const modes = [{ theme: 'Mello' }, { theme: 'Fika', title: occasions.Fika }];
const modeFields = ['title', 'venue', 'date', 'time', 'greeting', 'inviteMessage'];
const cardStyle = document.createElement('style');
cardStyle.textContent = invitationCardStyles;
document.head.append(cardStyle);
$('inviteMessage').addEventListener('input', render);
$('cardLanguage').onchange = () => {
    const note = $('note');
    if (['You and me, dancing all night!', 'Du och jag dansar hela natten!'].includes(note.value)) {
        note.value = isSwedish() ? 'Du och jag dansar hela natten!' : 'You and me, dancing all night!';
    }
    chooseTheme(theme);
};
function updatePreviewColors(design) {
    const [, , first, second, third] = themes[design];
    const root = document.documentElement.style;
    root.setProperty('--theme-a', first);
    root.setProperty('--theme-b', second);
    root.setProperty('--theme-c', third);
}
updatePreviewColors(theme);
function chooseTheme(name, restore = false) {
    const from = Number(isInvite()), to = Number(Object.hasOwn(occasions, name));
    if (!restore && from !== to) {
        for (const key of modeFields) {
            modes[from][key] = $(key).value;
            $(key).value = modes[to][key] ?? '';
        }
    }
    const titles = isSwedish() ? swedishTitles : occasions;
    const messages = isSwedish() ? swedishMessages : invitationMessages;
    if (!restore && to && (!value('title') || [...Object.values(occasions), ...Object.values(swedishTitles)].includes(value('title'))))
        $('title').value = titles[name];
    if (to) {
        const message = $('inviteMessage');
        message.placeholder = messages[name];
        if (!restore && (!message.value.trim() || [...Object.values(invitationMessages), ...Object.values(swedishMessages)].includes(message.value)))
            message.value = message.placeholder;
    }
    theme = name;
    updatePreviewColors(name);
    modes[to].theme = name;
    $('builder').classList.toggle('inviting', !!to);
    $('ticketMode').setAttribute('aria-pressed', String(!to));
    $('inviteMode').setAttribute('aria-pressed', String(!!to));
    $('eventLabel').textContent = to ? ui('Invitation title') : ui('Event');
    $('invitePreview').hidden = !to;
    $('inviteMessageField').hidden = !to;
    $('status').textContent = to ? ui('Add a meeting place and time. No tickets or seats are shared.') : ui('Check your event details before sharing.');
    $('tryGift').textContent = name === 'Theatre' ? ui('▷ Preview curtains') : to ? ui('▷ Preview invitation') : ui('▷ Preview envelope');
    $('saved').textContent = to ? ui('Invitations are saved on this browser.') : ui('Seats, print notes and files stay out of history.');
    for (const b of $('themes').children) {
        b.hidden = Object.hasOwn(occasions, b.dataset.design) !== !!to;
        b.setAttribute('aria-pressed', String(b.dataset.design === theme));
    }
    updateSuggestion();
    render();
}
$('ticketMode').onclick = () => chooseTheme(modes[0].theme);
$('inviteMode').onclick = () => chooseTheme(modes[1].theme);
function render() {
    if (isInvite()) {
        $('invitePreview').innerHTML = invitationCard(theme, value('title'), value('venue'), value('date'), value('time'), value('inviteMessage'), 'h2', isSwedish());
        return;
    }
    const list = tickets();
    index %= list.length;
    $('count').textContent = ui('Ticket') + ' ' + (index + 1) + (uiSwedish() ? ' av ' : ' of ') + list.length;
    $('next').hidden = list.length === 1;
    Array.from(rowList.children).forEach((row, i) => row.classList.toggle('selected', i === index));
    draw(list[index], index + 1);
}
function updateSeatHelp() {
    $('seatHelp').textContent = $('includeSeats').checked
        ? ui('Guests will see the section, row and seat for every ticket. This won’t change your printed PDF.')
        : ui('Guests will see guest numbers only. Your printed PDF still includes seating.');
}
$('includeSeats').onchange = updateSeatHelp;
function updateSuggestion() {
    const text = suggestedGreeting(theme, isSwedish());
    $('greeting').placeholder = text;
    $('suggestion').textContent = ui('Use') + ' “' + text + '”';
}
$('suggestion').onclick = () => {
    $('greeting').value = '';
    $('greeting').focus();
};
updateSuggestion();
for (const [name, palette] of Object.entries(themes)) {
    const btn = document.createElement('button'), swatch = document.createElement('span');
    const [paper, ink, first, second, third] = palette;
    swatch.style.background = `linear-gradient(115deg, ${paper}, ${first} 28%, ${third} 52%, ${second} 78%, ${ink})`;
    btn.dataset.design = name;
    btn.append(swatch, ui(name));
    btn.setAttribute('aria-pressed', String(theme === name));
    btn.hidden = Object.hasOwn(occasions, name);
    btn.onclick = () => {
        chooseTheme(name);
        if (!isInvite()) {
            canvas.classList.remove('changed');
            void canvas.offsetWidth;
            canvas.classList.add('changed');
        }
    };
    $('themes').append(btn);
}
$('next').onclick = () => { index++; render(); };
function reset() {
    if (isInvite()) {
        for (const key of modeFields)
            $(key).value = '';
        render();
        return;
    }
    replaceRows([{}]);
    fields.forEach(f => f.value = '');
    index = 0;
    render();
}
$('clear').onclick = () => { reset(); $('status').textContent = ui('Enter details or import a booking.'); $('title').focus(); };
document.querySelector('form').onsubmit = e => e.preventDefault();
fields.forEach(f => f.oninput = () => { $('clear').textContent = ui('Clear all'); render(); });
$('save').onclick = () => {
    if (isInvite())
        return;
    $('title').setCustomValidity(value('title') ? '' : 'Enter an event name');
    if (!$('title').reportValidity())
        return;
    if (tickets().length > 12)
        return alert(ui('Please export up to 12 seats at a time.'));
    try {
        const pictures = tickets().map((s, i) => {
            draw(s, i + 1);
            // JPEG has no alpha. Back the ticket with white only for the PDF.
            ctx.save();
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
            return Uint8Array.from(atob(canvas.toDataURL('image/jpeg', .98).split(',')[1]), x => x.charCodeAt(0));
        });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(ticketPDF(pictures));
        a.download = 'gift-tickets.pdf';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    finally {
        render();
    }
};
replaceRows([{ section: 'A12', row: '5', seat: '16' }]);
if (isSwedish())
    chooseTheme(theme);
function checkDimensions(width, height) {
    if (![width, height].every(x => Number.isFinite(x) && x >= 1 && x <= 8192) || width * height > 16000000)
        throw Error('dimensions');
}
async function screenshot(file, signal) {
    // Only decode recognized raster formats. Never pass the original bytes to OCR.
    const h = new DataView(await file.slice(0, 32).arrayBuffer());
    let type;
    if (h.getUint32(0) === 0x89504e47 && h.getUint32(4) === 0x0d0a1a0a) {
        checkDimensions(h.getUint32(16), h.getUint32(20));
        type = 'image/png';
    }
    else if (h.getUint16(0) === 0xffd8 && h.getUint8(2) === 0xff)
        type = 'image/jpeg';
    else if (h.getUint32(0) === 0x52494646 && h.getUint32(8) === 0x57454250)
        type = 'image/webp';
    else
        throw Error('format');
    const url = URL.createObjectURL(file.slice(0, file.size, type));
    const img = new Image();
    const cancel = () => img.removeAttribute('src');
    try {
        signal.throwIfAborted();
        signal.addEventListener('abort', cancel, { once: true });
        await new Promise((ok, fail) => { img.onload = ok; img.onerror = fail; img.src = url; });
        signal.throwIfAborted();
        const w = img.naturalWidth, h = img.naturalHeight;
        checkDimensions(w, h);
        const scale = Math.min(1, 2400 / Math.max(w, h));
        const out = document.createElement('canvas');
        out.width = Math.max(1, Math.round(w * scale));
        out.height = Math.max(1, Math.round(h * scale));
        out.getContext('2d').drawImage(img, 0, 0, out.width, out.height);
        return out;
    }
    finally {
        signal.removeEventListener('abort', cancel);
        cancel();
        URL.revokeObjectURL(url);
    }
}
async function readFile(file) {
    const controller = new AbortController();
    let timer;
    const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => { reject(Error('timeout')); controller.abort(); }, 30000);
    });
    try {
        return await Promise.race([extractBooking(file, controller.signal), deadline]);
    }
    finally {
        clearTimeout(timer);
    }
}
async function extractBooking(file, signal) {
    if (file.size > 12 * 1024 * 1024)
        throw Error('size');
    if (/\.txt$/i.test(file.name)) {
        if (file.size > 131072)
            throw Error('size');
        return file.text();
    }
    let image;
    if (/\.pdf$/i.test(file.name)) {
        const pdf = await import('./pdf.min.mjs');
        pdf.GlobalWorkerOptions.workerSrc = './pdf.worker.min.mjs';
        const data = await file.arrayBuffer();
        signal.throwIfAborted();
        const task = pdf.getDocument({ data, enableXfa: false, useWasm: false, useWorkerFetch: false,
            maxImageSize: 16000000, canvasMaxAreaInBytes: 64000000, disableWorkerRendering: true });
        let cleanup;
        const stop = () => cleanup ??= task.destroy().catch(() => { });
        signal.addEventListener('abort', stop, { once: true });
        try {
            const doc = await task.promise;
            const page = await doc.getPage(1);
            const text = (await page.getTextContent()).items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('');
            if (text.length > 131072)
                throw Error('size');
            if (text.trim().length > 20)
                return text;
            const base = page.getViewport({ scale: 1 });
            const viewport = page.getViewport({ scale: 1800 / Math.max(base.width, base.height) });
            checkDimensions(viewport.width, viewport.height);
            image = document.createElement('canvas');
            image.width = Math.ceil(viewport.width);
            image.height = Math.ceil(viewport.height);
            await page.render({ canvas: image, viewport }).promise;
        }
        finally {
            signal.removeEventListener('abort', stop);
            await stop();
        }
    }
    else
        image = await screenshot(file, signal);
    signal.throwIfAborted();
    const base = new URL('.', location.href).href;
    const worker = await Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', workerBlobURL: false, corePath: base + 'tesseract-core-lstm.js', langPath: base, cacheMethod: 'none' });
    const stop = () => worker.terminate();
    try {
        signal.throwIfAborted();
        signal.addEventListener('abort', stop, { once: true });
        return (await worker.recognize(image)).data.text.slice(0, 131072);
    }
    finally {
        signal.removeEventListener('abort', stop);
        if (!signal.aborted)
            await stop();
    }
}
function parse(text) {
    const find = re => text.match(re)?.[1]?.trim() || '';
    return {
        title: find(/^(?:event|evenemang|title|artist)[ :–-]+(.+)$/im),
        venue: find(/^(?:venue|arena|location|spelplats)[ :–-]+(.+)$/im) || find(/^([^\n]{1,45}\b(?:Arena|Hall|Theatre|Stadium))\b/im),
        date: find(/\b(\d{4}-\d\d-\d\d|\d{1,2}[ ./-](?:[a-zåäö]{3,10}|\d\d)[ ./-]\d{4})\b/i),
        time: find(/\b([012]?\d:[0-5]\d)\b/),
        section: find(/\b(?:section|sektion|block)[ :]+([a-z0-9-]{1,12})\b/i),
        row: find(/\b(?:row|rad)[ :]+([a-z0-9]{1,6})\b/i),
        seats: find(/\b(?:seats?|platser|plats)[ :]+(\d{1,5}[a-z]?(?: *, *\d{1,5}[a-z]?)*)\b/i)
    };
}
$('file').onchange = async (e) => {
    const input = e.currentTarget, file = input.files[0];
    if (!file)
        return;
    const form = input.form;
    const controls = [...Array.from(form.elements).filter((element) => element instanceof HTMLInputElement || element instanceof HTMLButtonElement), $('save'), $('share'), $('draft'), $('tryGift'), $('vaultTab')];
    controls.forEach(f => f.disabled = true);
    $('status').textContent = ui('Reading locally…');
    try {
        const data = parse(await readFile(file));
        if (!Object.values(data).some(Boolean))
            throw Error();
        const { section, row, seats, ...details } = data;
        const numbers = seats.split(/ *, */);
        if (numbers.length > maxTickets)
            throw Error('Too many tickets');
        reset();
        replaceRows(numbers.map(seat => ({ section, row, seat })));
        for (const [k, v] of Object.entries(details)) {
            const field = document.getElementById(k);
            field.value = v.slice(0, field.maxLength);
        }
        $('clear').textContent = ui('Clear all');
        $('status').textContent = ui('Check every field before printing. Only the first page was read. Enter ranges as separate seats.');
        render();
    }
    catch {
        $('status').textContent = ui('Could not read the file. Fields unchanged. Try a clear screenshot or enter details manually.');
    }
    finally {
        input.value = '';
        controls.forEach(f => f.disabled = false);
        refreshRows();
    }
};
