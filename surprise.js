const occasions = { Fika: 'Fika together', Semla: 'Semmeldagen', Dinner: 'Dinner together', 'Valentine dinner': 'Valentine’s dinner' };
const invitationMessages = {
    Fika: 'Join us for coffee, something sweet and a good catch-up.',
    Semla: 'Come celebrate Semmeldagen with coffee and plenty of whipped cream!',
    Dinner: 'Join us for dinner and good conversation. We’d love to see you.',
    'Valentine dinner': 'Join us for a candlelit dinner to celebrate Valentine’s Day.'
};
const swedishTitles = {
    Fika: 'Fika tillsammans', Semla: 'Semmeldagen', Dinner: 'Middag tillsammans',
    'Valentine dinner': 'Middag på alla hjärtans dag'
};
const swedishMessages = {
    Fika: 'Kom och fika med oss! Vi bjuder på något gott och en stund att prata ikapp.',
    Semla: 'Fira semmeldagen med oss! Det blir kaffe, semlor och extra mycket grädde.',
    Dinner: 'Välkommen på middag! Vi ser fram emot god mat och trevligt sällskap.',
    'Valentine dinner': 'Fira alla hjärtans dag med oss över en middag i levande ljus.'
};
const invitationMessageLimit = 160;
function invitationCard(design, title, venue, date, time, message, heading = 'h1', swedish = false) {
    const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const [paper, ink, , , accent] = themes[design];
    return `<div class="invitationCard" style="--card-paper:${paper};--card-ink:${ink};--card-accent:${accent}">
 ${occasionArt(design)}
 <small class="cardKicker">${swedish ? 'Välkommen!' : 'You’re invited'}</small>
 <${heading} class="cardTitle" tabindex="-1">${escapeText(title || (swedish ? swedishTitles : occasions)[design])}</${heading}>
 <p class="cardMessage">${escapeText(message || (swedish ? swedishMessages : invitationMessages)[design])}</p>
 ${date || time || venue ? `<div class="cardDetails">${date || time ? `<strong>${escapeText([date, time].filter(Boolean).join(' · '))}</strong>` : ''}${venue ? `<span>${escapeText(venue)}</span>` : ''}</div>` : ''}
 </div>`;
}
const invitationCardStyles = `
.invitationCard{background:var(--card-paper);color:var(--card-ink);padding:clamp(24px,6%,48px);border:1px solid var(--card-accent);border-radius:8px;outline:1px solid var(--card-accent);outline-offset:-9px;box-shadow:0 12px 30px #0003;text-align:center;overflow-wrap:anywhere}
.invitationCard .occasionArt{display:block;width:min(56%,200px);margin:0 auto 16px;overflow:visible}
.invitationCard .cardKicker{color:inherit;text-transform:uppercase;letter-spacing:.18em;font:700 11px/1.3 system-ui;letter-spacing:.18em}
.invitationCard .cardTitle{color:inherit;font:italic 600 clamp(29px,6vw,57px)/1.07 Georgia;letter-spacing:-.03em;margin:12px auto;outline:none}
.invitationCard .cardMessage,#result .cardMessage{color:inherit;font:16px/1.5 system-ui;white-space:pre-wrap;margin:12px auto 0;max-width:34ch}
.invitationCard .cardDetails{border-top:1px solid var(--card-accent);margin-top:22px;padding-top:16px;font:15px/1.45 system-ui}
.invitationCard .cardDetails>*{display:block}
.invitationCard .cardDetails span+span,.invitationCard .cardDetails strong+span{margin-top:4px}
@media print{.invitationCard{box-shadow:none;break-inside:avoid;max-width:150mm;margin-inline:auto;print-color-adjust:exact;-webkit-print-color-adjust:exact}}
`;
function occasionArt(name) {
    const cup = `<g stroke="#ffe7bc" fill="none" stroke-width="4" stroke-linecap="round">
 <path class="steam" d="M96 60Q78 48 94 35T93 10M127 56Q110 41 125 29T126 5M155 60Q138 48 154 35T154 16"/>
 </g><ellipse cx="131" cy="147" rx="100" ry="15" fill="#edb274"/>
 <path d="M174 87Q226 69 214 101Q210 118 174 119" stroke="#fff4df" stroke-width="11" fill="none"/>
 <path d="M58 78H190Q189 151 124 146Q60 149 58 78" fill="#fff4df"/>
 <ellipse cx="124" cy="78" rx="66" ry="15" fill="#fbe1b9"/>
 <ellipse cx="124" cy="79" rx="57" ry="10" fill="#633521"/>
 <path d="M124 84Q91 75 110 75Q118 74 124 78Q130 74 138 75Q156 76 124 84" fill="#f7cf91"/>
 <path d="M83 106Q124 120 166 106" stroke="#c96045" stroke-width="5" fill="none"/>`;
    const bun = `<ellipse cx="130" cy="150" rx="99" ry="13" fill="#a9c5e1"/>
 <path d="M48 98H212Q210 150 130 147Q54 148 48 98" fill="#d88538"/>
 <ellipse cx="130" cy="99" rx="82" ry="16" fill="#f7bc68"/>
 <ellipse cx="130" cy="99" rx="50" ry="10" fill="#af6028"/>
 <g fill="#fff8e4" stroke="#f1d5ac" stroke-width="2">
 <path d="M49 103Q36 84 67 77Q97 73 122 58Q148 74 192 76Q222 79 210 102Q197 119 173 103Q150 118 130 103Q107 120 85 103Q63 115 49 103Z"/>
 <path d="M60 83Q46 64 77 57L137 35L193 60Q213 75 193 84Q176 93 161 83Q138 97 120 83Q95 98 82 84Q69 89 60 83Z"/></g>
 <path d="M63 53Q124 -23 197 53Q182 61 130 68Z" fill="#e69a45"/>
 <path d="M76 45Q126 -9 184 45Q142 37 129 54Q103 39 76 45" fill="#fff6e3"/>
 ${Array.from({ length: 29 }, (_, i) => `<circle class="sugar" cx="${45 + i * 29 % 173}" cy="${5 + i * 13 % 52}" r="${1 + i % 3}" fill="white" style="animation-delay:-${i * .19}s"/>`).join('')}`;
    const dinner = `<ellipse cx="130" cy="147" rx="112" ry="13" fill="#e6ac7866"/>
 <path d="M122 143V77H138V143M110 143H150" stroke="#fada98" stroke-width="5" fill="#ffe1ad"/>
 <path class="flame" fill="#ffbf55" d="M130 72Q109 64 131 35Q152 62 130 72Z"/>
 ${[0, 1].map(i => `<g transform="translate(${i ? 199 : 61} 87) rotate(${i ? -13 : 13})">
 <path d="M-25 -44H25Q36 7 0 7Q-36 7 -25 -44M0 7V53M-19 53H19" stroke="#ffe7b5" stroke-width="4" fill="none"/>
 <path d="M-22 -20H22Q20 3 0 3Q-20 3 -22 -20" fill="#f26978"/>
 </g>`).join('')}
 <path fill="#ff8f9e" d="M130 26Q103 9 119 4Q127 2 130 10Q133 2 141 4Q157 9 130 26"/>`;
    return `<svg class="occasionArt" viewBox="0 0 260 170" aria-hidden="true">${name === 'Fika' ? cup : name === 'Semla' ? bun : dinner}</svg>`;
}
const themes = {
    Fika: ['#264e47', '#fff2cc', '#d58762', '#ddbd7a', '#92b69d'],
    Semla: ['#263e67', '#fff4d8', '#ffba62', '#d18943', '#accee1'],
    Dinner: ['#122f38', '#ffe4aa', '#d28e4a', '#be4e54', '#4e9692'],
    'Valentine dinner': ['#70122e', '#fff1d2', '#fa566e', '#ffbaab', '#d79d61'],
    Theatre: ['#5b0d24', '#ffe4b2', '#c13047', '#92152e', '#e7b767'],
    Mello: ['#27104d', '#fff3b7', '#ff4297', '#39e4fa', '#aa66ff'],
    Valentine: ['#fff0e3', '#69102e', '#ca2046', '#f88d9b', '#bc7832'],
    Dune: ['#301c1b', '#ffe3ae', '#ffb43b', '#e57636', '#ad4023'],
    Avengers: ['#0c1932', '#fff3d5', '#e62446', '#ffcc44', '#2682df'],
    Aurora: ['#082d38', '#cefff0', '#4fffc3', '#5dd4e4', '#9484ff'],
    Party: ['#fff0cf', '#652051', '#f86289', '#ffa138', '#8181ff'],
    Disco: ['#2c174e', '#ffd6ea', '#ff644c', '#f6ae33', '#e252a9'],
    Riviera: ['#fff1c7', '#123d85', '#ff734d', '#4db6a2', '#2078bf'],
    Velvet: ['#511928', '#ffedc8', '#ac5264', '#cc9960', '#702337']
};
// Shared by the editor, printable PDF and self-contained recipient page.
function paintTicket(c, design, palette, guest, details, ticket = {}) {
    const { section, row, seat } = ticket;
    const read = (key) => details[key] || '';
    const [bg, ink, ...colors] = palette;
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.save();
    c.scale(c.canvas.width / 900, c.canvas.height / 384);
    c.beginPath();
    c.roundRect(0, 0, 900, 384, 13);
    for (const y of [0, 384]) {
        c.moveTo(723, y);
        c.arc(705, y, 18, 0, Math.PI * 2);
    }
    c.clip('evenodd');
    c.fillStyle = bg;
    c.fillRect(0, 0, 900, 384);
    c.fillStyle = ink;
    c.fillRect(705, 0, 195, 384);
    function line(text, x, y, size, max, color = ink, font = 'bold', family = 'Arial') {
        c.fillStyle = color;
        c.font = font + ' ' + size + 'px ' + family;
        c.fillText(text, x, y, max);
    }
    c.save();
    c.beginPath();
    c.rect(0, 0, 705, 384);
    c.clip();
    if (design === 'Mello') {
        // A fan of stage lights behind a standing microphone.
        for (let i = 0; i < 9; i++) {
            c.fillStyle = colors[i % 3];
            c.globalAlpha = .48;
            c.beginPath();
            c.moveTo(615, 196);
            c.lineTo(500 + i * 28, 0);
            c.lineTo(513 + i * 28, 0);
            c.fill();
        }
        c.globalAlpha = 1;
        c.save();
        c.translate(607, 92);
        c.rotate(.35);
        c.lineWidth = 7;
        c.strokeStyle = ink;
        c.beginPath();
        c.moveTo(-37, 0);
        c.arc(0, 0, 37, Math.PI, 0, true);
        c.moveTo(0, 37);
        c.lineTo(0, 107);
        c.stroke();
        c.fillStyle = ink;
        c.beginPath();
        c.roundRect(-26, -55, 52, 80, 26);
        c.fill();
        c.fillStyle = bg;
        for (let y = -36; y <= 0; y += 12)
            for (const x of [-26, 11])
                c.fillRect(x, y, 15, 5);
        c.restore();
        for (const [x, y, r] of [[510, 93, 26], [539, 159, 36], [659, 116, 29], [678, 58, 18]])
            line('✦', x, y, r, r);
    }
    else if (design === 'Valentine') {
        // Two overlapping paper hearts and a stitched border.
        const heart = new Path2D('M0 70 C-18 50 -75 15 -75 -21 C-75 -65 -22 -74 0 -39 C22 -74 75 -65 75 -21 C75 15 18 50 0 70Z');
        for (const [x, y, angle, scale, fill] of [[570, 83, -.28, .8, colors[1]], [621, 102, .24, .84, colors[0]]]) {
            c.save();
            c.translate(x, y);
            c.rotate(angle);
            c.scale(scale, scale);
            c.fillStyle = fill;
            c.fill(heart);
            c.scale(.86, .86);
            c.strokeStyle = bg;
            c.lineWidth = 2;
            c.setLineDash([5, 4]);
            c.stroke(heart);
            c.restore();
        }
        for (const [x, y, size] of [[509, 151, 23], [657, 45, 21], [542, 172, 12], [607, 28, 12]])
            line('✦', x, y, size, size, colors[2]);
    }
    else if (design === 'Theatre') {
        c.fillStyle = '#28081d';
        c.fillRect(512, 0, 193, 184);
        for (const x of [512, 705]) {
            c.save();
            c.translate(x, 0);
            if (x === 705)
                c.scale(-1, 1);
            c.fillStyle = colors[0];
            c.fill(new Path2D('M0 0H98Q85 69 29 107L51 184H0Z'));
            c.fillStyle = colors[1];
            c.fill(new Path2D('M10 0H56Q46 60 17 106L28 184H9Z'));
            c.fillStyle = colors[2];
            c.fillRect(0, 104, 33, 6);
            c.restore();
        }
        line('✦', 587, 128, 56, 55);
        c.fillStyle = colors[2];
        c.fillRect(512, 180, 193, 4);
    }
    else if (design === 'Dune') {
        c.fillStyle = colors[0];
        c.beginPath();
        c.arc(611, 82, 60, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = ink;
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(611, 82, 69, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = ink;
        c.beginPath();
        c.arc(533, 43, 9, 0, Math.PI * 2);
        c.fill();
        for (const [fill, path] of [
            [colors[1], 'M495 150 Q550 149 686 76 L710 93 V188 H495Z'],
            [colors[2], 'M498 110 Q585 112 710 172 V190 H498Z'],
            [bg, 'M493 143 Q570 205 710 127 V197 H493Z']
        ]) {
            c.fillStyle = fill;
            c.fill(new Path2D(path));
        }
        c.beginPath();
        c.ellipse(613, 80, 104, 17, -.37, 0, Math.PI * 2);
        c.stroke();
    }
    else if (design === 'Avengers') {
        // Original comic-book burst, halftone and bolt.
        for (let i = 0; i < 16; i++) {
            c.fillStyle = colors[0];
            c.beginPath();
            c.moveTo(607, 87);
            for (const a of [i * .393, i * .393 + .14])
                c.lineTo(607 + 106 * Math.cos(a), 87 + 106 * Math.sin(a));
            c.fill();
        }
        c.fillStyle = ink;
        for (let x = 510; x < 703; x += 10)
            for (let y = 8; y < 184; y += 10) {
                const r = Math.hypot(x - 607, y - 87);
                if (r < 100) {
                    c.beginPath();
                    c.arc(x, y, 2.7 - r * .022, 0, 7);
                    c.fill();
                }
            }
        const bolt = new Path2D('M613 16 L660 16 621 72 660 72 557 179 586 102 552 102Z');
        c.lineWidth = 12;
        c.strokeStyle = bg;
        c.stroke(bolt);
        c.fillStyle = colors[1];
        c.fill(bolt);
    }
    else if (design === 'Aurora') {
        for (let i = 0; i < 70; i++) {
            c.strokeStyle = colors[Math.floor(i / 24)];
            c.globalAlpha = .35;
            c.beginPath();
            c.moveTo(500 + i * 3, 0);
            c.lineTo(545 + i * 3, 90 + 38 * Math.sin(i / 9) + i);
            c.stroke();
        }
        c.globalAlpha = 1;
        for (const [x, y] of [[554, 129], [642, 48], [580, 65], [662, 198]])
            line('✦', x, y, 24, 28);
    }
    else if (design === 'Party') {
        for (let i = 0; i < 12; i++) {
            c.fillStyle = colors[i % 3];
            c.beginPath();
            c.arc(603 + 76 * Math.cos(i * 1.83), 80 + 70 * Math.sin(i * 1.83), 10 + i * 1.3, 0, Math.PI * 2);
            c.fill();
        }
    }
    else if (design === 'Disco') {
        for (let i = 0; i < 7; i++) {
            c.strokeStyle = colors[i % 3];
            c.lineWidth = 19;
            c.beginPath();
            c.arc(645, -30, 39 + i * 19, 0, Math.PI * 2);
            c.stroke();
        }
        for (const [x, y, r] of [[455, 56, 22], [623, 162, 36], [548, 191, 14], [653, 289, 18]])
            line('✦', x, y, r * 1.7, 80);
    }
    else if (design === 'Riviera') {
        c.fillStyle = colors[0];
        c.beginPath();
        c.arc(621, 88, 56, 0, 7);
        c.fill();
        for (let i = 0; i < 6; i++) {
            c.strokeStyle = colors[i % 2 + 1];
            c.lineWidth = 6;
            c.beginPath();
            for (let x = 529; x < 730; x++)
                c.lineTo(x, 125 + 12 * i + 10 * Math.sin(x / 16));
            c.stroke();
        }
    }
    else {
        c.strokeStyle = colors[1];
        c.strokeRect(12, 12, 681, 360);
        for (let i = 0; i < 16; i++) {
            c.beginPath();
            c.ellipse(606, 98, 65, 21, i * Math.PI / 16, 0, 7);
            c.stroke();
        }
    }
    c.restore();
    const sv = details.swedish;
    line(sv ? (design === 'Valentine' ? '♥    M E D   K Ä R L E K   •   1 4   F E B' : '✦    E N   G Å V A   T I L L   D I G') : design === 'Valentine' ? '♥    W I T H   L O V E   •   1 4   F E B' : '✦    A   G I F T   F O R   Y O U', 38, 49, 15, 350);
    const title = read('title') || (sv ? 'Ditt evenemang' : 'Your event');
    const parts = title.match(/^(.{10,25})\s(.+)$/);
    const rows = title.length > 18 ? (parts ? parts.slice(1) : [title.slice(0, 26), title.slice(26)].filter(Boolean)) : [title];
    rows.forEach((s, i) => line(s, 35, rows.length === 1 ? 150 : 111 + i * 54, rows.length === 1 ? 72 : 52, 456, ink, ['Disco', 'Mello', 'Avengers'].includes(design) ? 'bold' : 'italic', ['Mello', 'Avengers'].includes(design) ? 'Arial' : 'Georgia'));
    line([read('date'), read('time')].filter(Boolean).join('   /   '), 38, 217, 25, 596);
    line(read('venue'), 38, 250, 22, 615, ink, 'normal');
    c.strokeStyle = ink;
    c.setLineDash([5, 6]);
    c.beginPath();
    c.moveTo(38, 274);
    c.lineTo(664, 274);
    c.stroke();
    line(read('note'), 38, 317, 25, 620, ink, 'italic', 'Georgia');
    line(sv ? 'MINNESBILJETT    •    EJ GILTIG FÖR ENTRÉ' : 'KEEPSAKE ONLY    •    NOT VALID FOR ENTRY', 38, 355, 13, 610);
    const stub = [[sv ? 'SEKTION' : 'SECTION', section], [sv ? 'RAD' : 'ROW', row], [sv ? 'PLATS' : 'SEAT', seat]].filter(pair => pair[1]);
    if (!stub.length)
        stub.push([sv ? 'GÄST' : 'GUEST', String(guest).padStart(2, '0')]);
    stub.forEach(([key, v], i) => {
        const y = 192 + (i - (stub.length - 1) / 2) * 104;
        c.textAlign = 'center';
        line(key, 802, y - 20, 14, 140, bg);
        line(v, 802, y + 26, 42, 158, bg);
    });
    c.restore();
}
function suggestedGreeting(design, swedish = false) {
    if (swedish)
        return {
            Fika: 'Ska vi ta en fika?', Semla: 'Spara plats för en semla!', Dinner: 'Sugen på middag?',
            'Valentine dinner': 'En kväll att fira kärleken.', Theatre: 'Snart går ridån upp…',
            Mello: 'Redo för Mello?', Valentine: 'Till dig, mitt hjärta.', Dune: 'Något rör sig under sanden.',
            Avengers: 'Redo för nästa uppdrag?', Aurora: 'Vi ses under stjärnorna.',
            Party: 'Nu firar vi!', Disco: 'Får jag lov?', Riviera: 'Lite solsken till dig.', Velvet: 'En kväll bara för dig.'
        }[design];
    return {
        Fika: 'Coffee and a little time together?', Semla: 'Save room for a semla!', Dinner: 'Come to dinner?', 'Valentine dinner': 'A table for two, just us.', Theatre: 'The curtain is about to rise…',
        Mello: 'Ready for Mello?', Valentine: 'For you, my love.', Dune: 'Something stirs beneath the sand.',
        Avengers: 'Ready for your next mission?', Aurora: 'Meet me under the stars.',
        Party: 'Let’s celebrate together!', Disco: 'Save me a dance?', Riviera: 'A little sunshine for you.',
        Velvet: 'An evening just for you.'
    }[design];
}
// The exported card is self-contained. Only explicitly selected fields cross this boundary.
function surprisePage([design, count, title, venue, date, time, greeting = "", extra, language], swedish = language === 'sv') {
    const invite = Object.hasOwn(occasions, design);
    const theatre = design === 'Theatre';
    const motif = design === 'Valentine dinner' ? 'Valentine' : ['Theatre', 'Mello', 'Valentine', 'Dune', 'Avengers'].includes(design) ? design : 'classic';
    const palette = {
        Fika: ['#102f28', '#426950', '#bb583b', '#e6ac63', '#ffedba'],
        Semla: ['#162947', '#3d6991', '#ae652d', '#ffbf67', '#fff2d6'],
        Dinner: ['#091b29', '#365556', '#b53e4a', '#d19855', '#ffe9b7'],
        'Valentine dinner': ['#420c24', '#992043', '#ee5777', '#ffb29f', '#ffebc5'],
        Theatre: ['#240413', '#7d1b32', '#c32342', '#dcad52', '#ffe1a1'],
        Mello: ['#180946', '#6828aa', '#ff3991', '#45d9ff', '#fff1a6'],
        Valentine: ['#420c24', '#992043', '#ee5777', '#ffb29f', '#ffebc5'],
        Dune: ['#291315', '#9c4920', '#c65729', '#efac62', '#ffeab7'],
        Avengers: ['#091631', '#14488a', '#cc1a3b', '#458cdd', '#ffda52'],
        Aurora: ['#062732', '#124e65', '#908afa', '#37d4c2', '#c0ffe8'],
        Party: ['#3c154f', '#9a326d', '#ff5588', '#fcb33e', '#fff4ba'],
        Disco: ['#170e37', '#672281', '#fb4a98', '#ff965c', '#ffe89d'],
        Riviera: ['#062747', '#155675', '#00acb4', '#ffc677', '#fff2c3'],
        Velvet: ['#200c1c', '#65193d', '#bf3860', '#d5885a', '#ffe2a1']
    }[design];
    const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const t = (sv, en) => swedish ? sv : en;
    const text = t('En överraskning', 'A surprise');
    const love = motif === 'Valentine';
    // Only public fields enter the card. Preserve readable text for small screens and screen readers.
    const details = escape(JSON.stringify({ title, venue, date, time, swedish, seating: invite ? undefined : extra }));
    const whenWhere = escape([date, time, venue].filter(Boolean).join(' • '));
    const width = count > 4 ? 1350 : 2250;
    const tickets = invite ? '' : Array.from({ length: count }, (_, i) => `<article><canvas width="${width}" height="${width * 384 / 900}" role="img" aria-label="${t('Gäst', 'Guest')} ${i + 1} · ${t('Ej giltig för entré', 'Not valid for entry')}"></canvas></article>`).join('');
    const delivery = { Dune: desertDelivery, Mello: stageDelivery, Valentine: stageDelivery }[motif];
    const heading = escape(greeting.trim() || suggestedGreeting(design, swedish));
    const intro = {
        Dune: ['☀', t('ÖKNENS POST', 'DESERT DELIVERY'), t('Kalla på masken', 'Call the worm')],
        Mello: ['♫', t('DIREKT FRÅN SCENEN', 'LIVE ON STAGE'), t('Starta showen', 'Start the show')],
        Valentine: ['♥', t('14 FEBRUARI', '14 FEBRUARY'), t('Följ hjärtat', 'Follow my heart')]
    }[motif];
    return `<!doctype html><html lang="${t('sv', 'en')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${text}</title>
<style>
:root{--night:${palette[0]};--glow:${palette[1]};--rose:${palette[2]};--peach:${palette[3]};--gold:${palette[4]}}
*{box-sizing:border-box}body{margin:0;color:white;background:var(--night);font:16px system-ui,sans-serif;text-align:center}
body:before{content:'';position:fixed;inset:0;z-index:-2;background:radial-gradient(ellipse at 50% 54%,var(--glow),transparent 72%),linear-gradient(112deg,transparent 11%,#fff1 12%,transparent 29%),linear-gradient(-112deg,transparent 11%,#fff1 12%,transparent 29%)}
#sky{position:fixed;inset:0;pointer-events:none;z-index:-1}i{position:absolute;color:var(--gold);font-style:normal;animation:twinkle 3s alternate infinite}
main{width:min(92%,590px);margin:auto;min-height:100vh;min-height:100svh;display:grid;align-content:center;padding:64px 0}
h1{font:italic 600 clamp(38px,7vw,68px)/1.04 Georgia;letter-spacing:-.045em;margin:26px auto 12px;text-wrap:balance}
small{font-size:11px;letter-spacing:.18em;font-weight:700;color:var(--gold)}
button{cursor:pointer;background:none;color:inherit;font:inherit;border:none;border-radius:32px;padding:12px 20px}
button:focus-visible{outline:3px solid var(--gold)}
#sound{position:absolute;top:10px;right:10px;color:var(--gold);font-size:14px}
#open{display:block;width:min(93%,430px);margin:clamp(48px,10vh,110px) auto 0;padding:0;perspective:1000px}
.mail{position:relative;display:block;aspect-ratio:1.72;background:var(--glow);border-radius:14px;box-shadow:0 28px 55px #08032088;animation:float 3s infinite alternate ease-in-out}
.mail span{position:absolute;inset:0;border-radius:14px}
.mail .paper{inset:6%;color:var(--glow);background:var(--gold);padding-top:6%;font:bold 36px Georgia;transition:transform .65s .55s}
.front{z-index:3;background:linear-gradient(32deg,var(--peach),var(--rose) 50%,var(--peach));clip-path:polygon(0 0,50% 60%,100% 0,100% 100%,0 100%)}
.front:after{content:'';position:absolute;inset:0;background:linear-gradient(130deg,var(--rose),var(--peach));clip-path:polygon(0 100%,50% 38%,100% 100%)}
.lid{z-index:4;clip-path:polygon(0 0,100% 0,100% 5%,53% 62%,50% 63%,47% 62%,0 5%);background:linear-gradient(155deg,var(--rose),var(--glow));transform-origin:top;transition:transform .65s,z-index 0s .33s}
.mail .seal{z-index:5;inset:53% auto auto 50%;transform:translate(-50%,-50%);width:19%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:linear-gradient(120deg,#fff6cb,#efad52,#fff2ac);color:var(--night);box-shadow:0 5px 15px #25142166;outline:1px solid #7e422d66;outline-offset:-6px;font-size:clamp(22px,6vw,36px);transition:.22s}
.hint{display:inline-block;margin-top:40px;padding:14px 28px;background:#ffffff16;border:1px solid #fff5;border-radius:40px;font-weight:600}
.go .seal,.go .hint{opacity:0}.go .lid{transform:rotateX(180deg);z-index:0}.go .paper{transform:translateY(-56%);z-index:1}.go .mail{animation:none}
#number{font:italic bold min(45vw,230px) Georgia;color:var(--gold);text-shadow:0 0 75px var(--rose)}
#result{animation:appear .55s ease-out}#result h1{overflow-wrap:anywhere}#result p{margin:20px 0 34px;line-height:1.5}
article{margin:22px auto;filter:drop-shadow(0 10px 16px #0003)}
article canvas{display:block;width:100%;height:auto}
#result .details{font-size:clamp(16px,3vw,20px);line-height:1.45;color:var(--gold);overflow-wrap:anywhere}
#print{background:var(--gold);color:var(--night);font-weight:bold;margin-top:18px}#again{display:block;margin:10px auto}
#confetti{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
@keyframes float{to{transform:translateY(-9px) rotate(-1deg)}}@keyframes twinkle{from{opacity:.2}to{opacity:.9}}@keyframes appear{from{transform:translateY(25px);opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media print{@page{size:A4;margin:15mm}body{background:white;color:black;print-color-adjust:exact;-webkit-print-color-adjust:exact}body:before,#sky,#confetti,button,#again,#sound,#cover,#number,#result>small{display:none!important}main{display:block;width:100%;padding:0;min-height:0}article{break-inside:avoid;box-shadow:none}h1{font-size:32px}}
body.Mello:before{background:repeating-conic-gradient(from 6deg at 50% 108%,#38dfff25 0deg,transparent 9deg,#ff499928 15deg,transparent 21deg),radial-gradient(ellipse at bottom,var(--glow),transparent 80%)}
body.Dune:before{background:radial-gradient(ellipse 96% 32% at 15% 110%,#421d18 99%,transparent),radial-gradient(ellipse 95% 43% at 95% 114%,#843b20 99%,transparent),radial-gradient(circle at 75% 30%,#ffc67785 0 14vmin,transparent 14.2vmin),linear-gradient(#251722,#b65726)}
.special #result{animation-duration:1s}.special #cover{overflow:visible}.special{overflow-x:clip}
.special #cover{position:relative}
.special #open{margin:0 auto;position:relative;display:grid;align-items:center}
.special #sound{z-index:5}
.special .mail{display:none}
.special .delivered .mail{display:block;animation:deliver 1.55s cubic-bezier(.37,0,.2,1) both}
.special #summon,.special .mail{grid-area:1/1;width:100%}.special .delivered #summon{visibility:hidden}
.special #open:disabled{opacity:1;color:inherit;cursor:default}
.special #number{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font:normal 500 min(28vw,150px) Georgia}
.special #number[hidden]{display:none}
#cover h1,#summon strong{overflow-wrap:anywhere;text-wrap:balance}
#summon{display:block;color:var(--gold)}
#summon strong{display:block;font:normal clamp(38px,7vw,62px)/1.07 Georgia;letter-spacing:-.04em;margin:clamp(28px,5vh,44px) auto}
.special .hint{background:#301512bf;margin-top:18px}
.beacon{display:grid;place-items:center;margin:0 auto 34px;border:1px solid #ffdc9277;border-radius:50%;width:78px;height:78px;box-shadow:0 0 0 11px #ffda830f,0 0 0 12px #ffda8333;font-size:36px}
.calling #summon{visibility:hidden}
.calling #number:before{content:'';position:absolute;border-radius:50%;width:42%;aspect-ratio:1;border:2px solid #ffdb90;box-shadow:0 0 0 12px #ffce7826;animation:pulse .92s ease-out 3}
#breach{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(136%,85vh);aspect-ratio:1;pointer-events:none}
#breach svg{width:100%;overflow:visible}
#breach .crest{transform-origin:250px 250px;animation:rise 1.92s cubic-bezier(.32,.02,.22,1) both}
#breach .throat{transform-origin:250px 250px;animation:gape 1.1s .75s ease-in-out both}
.delivered #breach{animation:sink 1.32s .46s ease-in-out both}
.special .go .lid{transition:transform .88s 1.46s ease-in-out,z-index 0s 1.9s}
.special .go .seal{transition:opacity .3s 1.36s}
.special .go .paper{transition:transform .9s 2.05s ease-in-out}
@keyframes pulse{from{transform:scale(.3)}to{opacity:0;transform:scale(2.4)}}
@keyframes rise{0%{opacity:0;transform:translateY(200px) scale(.22) rotate(-17deg)}52%{opacity:1}100%{transform:translateY(0) scale(1) rotate(0)}}
@keyframes gape{from{transform:scale(.28) rotate(-26deg)}to{transform:none}}
@keyframes sink{to{opacity:0;transform:translate(-50%,-18%) scale(.6)}}
@keyframes deliver{0%{opacity:0;transform:scale(.025) rotate(-24deg)}25%{opacity:1}100%{transform:scale(1) rotate(0)}}
@media(prefers-reduced-motion:reduce){.special .go .seal{opacity:1}}
body.Avengers:before{background:radial-gradient(#0003 1px,transparent 2px) 0 0/7px 7px,repeating-conic-gradient(at 50% 55%,#fff1 0deg,transparent 6deg),radial-gradient(var(--glow),var(--night))}

.special:not(.Dune) #number:before{animation-duration:.8s}
.special:not(.Dune) #breach{width:min(105%,67vh)}
.special:not(.Dune) .delivered #breach{animation:fadeStage 1s .35s both}
.beam{transform-origin:250px 365px;animation:sweep 1.4s ease-in-out infinite alternate}
.mic{transform-origin:250px 386px;animation:solo 1.2s cubic-bezier(.2,.8,.2,1) both}
.meter{transform-origin:0 370px;animation:levels .33s infinite alternate ease-in-out}
.Mello #summon strong{font:bold clamp(38px,7vw,62px)/1 system-ui;letter-spacing:-.05em}
.special.Mello .hint{background:#ff3991;color:#200b41}
body.Valentine:before{background:radial-gradient(ellipse at 50% 40%,#ae3155,transparent 70%),linear-gradient(145deg,#390a26,#650f31)}
.Valentine #summon strong{font-style:italic}
.special.Valentine .hint{background:#ffe5cf;color:#691030}
.Valentine .seal{background:radial-gradient(circle at 30% 20%,#ef4163,#870929);color:#ffebbe;outline-color:#ffb68d}

.Valentine .bloom{animation:bloom 1.1s .6s both;transform-origin:250px 240px}
.petal{animation:petal 1s cubic-bezier(.25,.65,.25,1) both}
@keyframes petal{from{transform:translateY(-320px) rotate(200deg);opacity:0}}
@keyframes bloom{from{transform:scale(.1);opacity:0}70%{transform:scale(1.05)}}
@keyframes levels{from{transform:scaleY(.16)}to{transform:scaleY(1.45)}}
@keyframes solo{from{transform:translateY(120px) scale(.3);opacity:0}to{transform:rotate(8deg)}}
@keyframes sweep{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes fadeStage{to{opacity:0;transform:translate(-50%,-50%) scale(1.3)}}
/* Decorative layers live behind the card, independent of the reveal timeline. */
#sky{overflow:hidden}
@media screen and (prefers-reduced-motion:no-preference){
 #sky:before,#sky:after{content:'';position:absolute;inset:-15%;animation:drift 18s ease-in-out infinite alternate}
 #sky:after{animation-duration:26s;animation-direction:alternate-reverse}
 .Dune #sky:before{background:radial-gradient(ellipse 75% 13% at 20% 75%,#ec944e45,transparent 85%),radial-gradient(ellipse 55% 9% at 88% 73%,#ffbe7355,transparent 85%)}
 .Dune #sky:after{background:radial-gradient(ellipse 80% 34% at 20% 107%,#692218a6 99%,transparent 99.5%)}
 .Mello #sky:before,.Mello #sky:after{background:conic-gradient(from -32deg at 50% 95%,transparent,#ff4ac437 9deg,transparent 18deg,transparent 50deg,#5ff7ff33 62deg,transparent 74deg);transform-origin:50% 95%;animation-name:spotlights;animation-duration:8s}
 .Mello #sky:after{animation-duration:13s}
 [data-theme="Aurora"] #sky:before,[data-theme="Aurora"] #sky:after{background:linear-gradient(112deg,transparent 24%,#33ffc826 35%,#58ffe95e 39%,transparent 46%,#a284ff54 62%,transparent 75%);mask-image:linear-gradient(black,transparent 85%);animation-name:ribbons}
 [data-theme="Riviera"] #sky:before,[data-theme="Riviera"] #sky:after{background:radial-gradient(ellipse 65% 24% at 32% 94%,#4fe0dc35 97%,#b4ffed55 99%,transparent 100%);animation-duration:10s}
 [data-theme="Riviera"] #sky:after{background-position:45vw 4vh;animation-duration:17s}
 [data-theme="Velvet"] #sky:before{background:repeating-linear-gradient(96deg,transparent 0,#ffbb7621 6%,#29071f33 12%,transparent 20%)}
 [data-theme="Party"] #sky:before,.Valentine #sky:before{background:radial-gradient(circle at 22% 30%,#ffde9e25,transparent 19%),radial-gradient(circle at 75% 74%,#ff91b936,transparent 25%)}
 [data-theme="Disco"] #sky:before,.Avengers #sky:before{inset:-24vmax;background:repeating-conic-gradient(transparent 0deg,#ffcc801a 5deg,transparent 10deg,transparent 25deg);animation:turnSky 95s linear infinite}
 .Avengers #sky:before{animation-duration:160s}
 #sky .fleck{position:absolute;left:var(--x);top:108%;opacity:0;color:var(--gold);font-size:var(--size);animation:lift var(--speed) linear var(--delay) infinite}
 .Dune #sky .fleck{left:-3%;top:var(--x);animation-name:wind;border-radius:50%;width:4px;height:2px;background:#ffd49f}
 @keyframes turnSky{to{transform:rotate(360deg)}}
 @keyframes drift{from{transform:translate(-8%,2%) rotate(-3deg)}to{transform:translate(8%,-3%) rotate(3deg)}}
 @keyframes ribbons{from{transform:skewX(-14deg) translateX(-8%)}to{transform:skewX(14deg) translateX(10%)}}
 @keyframes spotlights{from{transform:rotate(-26deg)}to{transform:rotate(26deg)}}
 @keyframes lift{0%,100%{opacity:0}15%,80%{opacity:.33}50%{transform:translate(5vw,-60vh) rotate(25deg)}100%{transform:translate(-4vw,-120vh) rotate(-24deg)}}
 @keyframes wind{0%,100%{opacity:0}15%,75%{opacity:.56}50%{transform:translate(55vw,-7vh)}100%{transform:translate(110vw,4vh)}}
}
.occasionArt{display:block;width:min(64%,275px);margin:0 auto 20px;overflow:visible}
.steam{animation:steam 3.2s ease-in-out infinite alternate}
.flame{transform-origin:130px 70px;animation:flame 1.4s ease-in-out infinite alternate}
.sugar{animation:sugar 3s linear infinite}
@keyframes steam{to{transform:translate(5px,-12px);opacity:.28}}
@keyframes flame{to{transform:scale(.88,1.14) rotate(-6deg)}}
@keyframes sugar{from{transform:translateY(-16px);opacity:0}50%{opacity:1}to{transform:translateY(14px);opacity:0}}
.Theatre #cover{position:fixed;inset:0;display:grid;align-content:center;justify-items:center;overflow:auto;z-index:2;padding:60px 5%}
.Theatre #cover[hidden]{display:none}
.Theatre #cover:before,.Theatre #cover:after{content:'';position:fixed;top:0;bottom:0;width:50.3%;z-index:-1;background:repeating-linear-gradient(90deg,#380419,#84132c 26%,#ba3542 47%,#730b29 72%,#370418 100%) 0 0/14vw 100%;box-shadow:inset 0 10vh 15vh #24041388,inset 0 -7vh 8vh #27041980;transition:transform 2.45s cubic-bezier(.55,.02,.22,1);border-bottom:12px double #edc680}
.Theatre #cover:before{left:0;border-right:1px solid #35041c}
.Theatre #cover:after{right:0;border-left:1px solid #35041c}
.Theatre #cover.go:before{transform:translateX(-104%)}
.Theatre #cover.go:after{transform:translateX(104%)}
.Theatre #cover.go>*{opacity:0;transition:opacity .32s}
.Theatre #cover h1{text-shadow:0 3px 14px #28010c;max-width:620px}
.Theatre #open{margin:24px auto 0}
.Theatre .hint{margin:0;background:#ffe4aa;color:#4b0d1b}
.Theatre #sound{z-index:4}
.Theatre #cover small{letter-spacing:.35em}
.Theatre .mail{display:none}
@media(prefers-reduced-motion:reduce){.Theatre #cover:before,.Theatre #cover:after{transition:none}}
${invite ? invitationCardStyles : ''}
</style><body data-theme="${design}" class="${motif}${delivery ? ' special' : ''}"><div id="sky" aria-hidden="true"></div>
<button id="sound" aria-pressed="true">♫ ${t('Ljud', 'Sound')} <span>●</span></button>
<main><div id="cover">${delivery ? '<div id="breach" hidden aria-hidden="true"></div>' : `<small>✦ &nbsp; ${theatre ? t('TEATER & BALETT', 'THEATRE & BALLET') : invite ? t('DU ÄR BJUDEN', 'YOU’RE INVITED') : t('HEMLIG POST', 'SPECIAL DELIVERY')} &nbsp; ✦</small>
<h1>${heading}</h1>
`}
<button id="open">${delivery ? `<span id="summon"><span class="beacon" aria-hidden="true">${intro[0]}</span><small>${intro[1]}</small><strong>${heading}</strong><span class="hint">${intro[2]}</span></span>` : ''}<span class="mail" aria-hidden="true"><span class="paper">✦</span><span class="front"></span><span class="lid"></span><span class="seal">${({ Mello: "♫", Dune: "☀", Avengers: "ϟ" })[motif] || "♥"}</span></span>${delivery ? '' : `<span class="hint">${theatre ? t('Dra upp ridån', 'Raise the curtain') : t('Öppna kuvertet', 'Open the envelope')}</span>`}</button></div>
<div id="number" hidden></div>
<div id="result" hidden>${invite ? invitationCard(design, title, venue, date, time, extra, 'h1', swedish) : `<small>✦ &nbsp; ${love ? t('GLAD ALLA HJÄRTANS DAG', 'HAPPY VALENTINE’S DAY') : t('ÖVERRASKNING!', 'SURPRISE!')} &nbsp; ✦</small>
<h1 tabindex="-1">${love ? escape(title) : t('Du ska på ' + escape(title) + '!', 'You’re going to ' + escape(title) + '!')}</h1>
<p>${love ? t('Min favoritplats är bredvid dig.', 'My favourite seat is next to you.') : t('Här är dina presentbiljetter.', 'Your gift tickets are here.')}</p>
${whenWhere ? `<p class="details">${whenWhere}</p>` : ''}`}<div hidden id="eventData">${details}</div>
${tickets}<button id="print">${t('Skriv ut eller spara som PDF', 'Print or save as PDF')}</button><button id="again">↻ &nbsp; ${t('Öppna igen', 'Open again')}</button></div></main>
${typeof cardMusic !== 'undefined' && cardMusic[design] ? '<div id="piano" hidden>' + cardMusic[design] + '</div>' : ''}
<canvas id="confetti" aria-hidden="true"></canvas><script>(${animateSurprise.toString()})(${JSON.stringify(palette)},${delivery ? delivery.toString() : 'null'},${paintTicket.toString()},${JSON.stringify(design)},${JSON.stringify(themes[design])})<\/script></body></html>`;
}
async function stageDelivery(get, wait, reduced, sound) {
    const love = document.body.classList.contains('Valentine');
    const cover = get('cover'), scene = get('breach'), number = get('number');
    const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
    cover.classList.add('calling');
    if (!reduced) {
        number.hidden = false;
        for (const n of [3, 2, 1]) {
            number.textContent = n;
            await wait(800);
        }
        number.hidden = true;
    }
    scene.innerHTML = love ?
        `<svg viewBox="0 0 500 500"><defs><linearGradient id="silk" x2=".8" y2="1"><stop stop-color="#fff5c9"/><stop offset=".42" stop-color="#ff90a5"/><stop offset="1" stop-color="#d11a4d"/></linearGradient></defs>
 <path class="bloom" d="M250 395 C208 352 67 275 72 170 C76 67 199 54 250 140 C301 54 424 67 428 170 C433 275 292 352 250 395" fill="url(#silk)" stroke="#ffedbd" stroke-width="3"/>
 ${repeat(54, i => {
            const a = i * Math.PI / 27, x = 250 + 192 * Math.sin(a) ** 3, y = 225 - 12 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
            return `<g transform="translate(${x} ${y}) rotate(${i * 47})"><path class="petal" style="animation-delay:${i * 12}ms" d="M0 16 Q-25 -5 0 -18 Q25 -5 0 16" fill="url(#silk)"/></g>`;
        })}</svg>` :
        `<svg viewBox="0 0 500 500"><defs><linearGradient id="chrome" x2="1" y2=".3"><stop stop-color="#4fcdff"/><stop offset=".38" stop-color="#fff9cd"/><stop offset=".8" stop-color="#ff74c4"/><stop offset="1" stop-color="#9844ee"/></linearGradient></defs>
 ${repeat(7, i => `<g transform="rotate(${(i - 3) * 18} 250 365)"><path class="beam" style="animation-delay:-${i * .23}s" d="M248 365 L182 -100 L318 -100 L252 365Z" fill="${['#ff42ab', '#5deaff', '#ffe084'][i % 3]}" opacity=".35"/></g>`)}
 <ellipse cx="250" cy="391" rx="157" ry="22" fill="#21134f" stroke="#52faff" stroke-width="4"/>
 <g class="mic" fill="url(#chrome)"><path d="M162 187 V223 A88 88 0 0 0 338 223 V187 M250 311 V383 M196 383 H304" fill="none" stroke="url(#chrome)" stroke-width="16" stroke-linecap="round"/>
 <rect x="187" y="81" width="126" height="197" rx="63" stroke="#fff5c5" stroke-width="3"/>
 ${repeat(6, i => `<rect x="202" y="${127 + 19 * i}" width="96" height="9" rx="5" fill="#321354"/>`)}</g>
 ${repeat(16, i => `<rect class="meter" x="${42 + i * 19 + (i > 7 ? 112 : 0)}" y="323" width="10" height="47" rx="5" fill="${i % 2 ? '#ff88d2' : '#4de7ff'}" style="animation-delay:-${i * .17}s"/>`)}</svg>`;
    scene.hidden = false;
    await wait(reduced ? 600 : 1850);
    cover.classList.add('delivered');
    cover.classList.remove('calling');
    if (reduced)
        await wait(600);
}
async function desertDelivery(get, wait, reduced, sound) {
    const cover = get('cover'), number = get('number'), breach = get('breach');
    // Excite damped resonances with fresh noise for each impact, gust and paper fold.
    function texture(layers) {
        const bus = sound();
        if (!bus)
            return;
        const audio = bus.context, rate = audio.sampleRate;
        const duration = Math.max(...layers.map(([delay, length]) => delay + length));
        const buffer = audio.createBuffer(1, Math.ceil(duration * rate), rate);
        const mix = buffer.getChannelData(0);
        for (const [delay, length, hz, width, attack, level] of layers) {
            const start = Math.floor(delay * rate), size = Math.floor(length * rate);
            const samples = new Float32Array(size);
            const angle = 2 * Math.PI * hz * (.96 + .08 * Math.random()) / rate;
            const radius = Math.exp(-Math.PI * width / rate);
            const a = 2 * radius * Math.cos(angle), b = radius * radius;
            let last = 0, prev = 0, peak = 0;
            for (let i = 0; i < size; i++) {
                const t = i / rate;
                const noise = (2 * Math.random() - 1) * Math.exp(-t * 3 / length);
                const value = noise + a * last - b * prev;
                prev = last;
                last = value;
                const envelope = Math.min(1, t / attack) * (1 - i / size) ** 2;
                samples[i] = value * envelope;
                peak = Math.max(peak, Math.abs(samples[i]));
            }
            const gain = level / Math.max(peak, .001);
            for (let i = 0; i < size; i++)
                mix[start + i] += samples[i] * gain;
        }
        for (let i = 0; i < mix.length; i++)
            mix[i] = .88 * Math.tanh(mix[i]);
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(bus);
        source.start();
    }
    function strike(depth) {
        const echo = .17 + .055 * Math.random();
        texture([
            [0, .68, 81, 8, .006, .65], [0, .36, 154, 24, .004, .32], [0, .12, 760, 500, .002, .2],
            [echo, .48, 105, 19, .012, .22], [.024, .84, 310, 210, .05, .13],
            [0, .91, 68, 48, .15, .09 * depth], [.05, .86, 1300, 950, .18, .045 * depth]
        ]);
    }
    cover.classList.add('calling');
    if (!reduced) {
        number.hidden = false;
        for (const n of [3, 2, 1]) {
            number.textContent = n;
            strike(4 - n);
            await wait(920);
        }
        number.hidden = true;
    }
    const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
    // Only fixed geometry is put into the SVG. Gift data stays outside it.
    breach.innerHTML = `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="shell" x2=".8" y2="1"><stop stop-color="#ffdf92"/><stop offset=".38" stop-color="#bd5724"/><stop offset=".72" stop-color="#79321d"/><stop offset="1" stop-color="#2c1315"/></linearGradient>
 <radialGradient id="depth"><stop stop-color="#080611"/><stop offset=".55" stop-color="#200e17"/><stop offset=".85" stop-color="#702618"/><stop offset="1" stop-color="#190d12"/></radialGradient>
 </defs>
 <g class="crest">
 ${repeat(9, i => `<ellipse cx="${288 - i * 5}" cy="${454 - i * 22}" rx="${87 + i * 11}" ry="${43 + i * 16}" fill="url(#shell)" stroke="#542018" stroke-width="4"/>`)}
 <circle cx="250" cy="250" r="189" fill="url(#shell)"/>
 ${repeat(36, i => `<g transform="rotate(${i * 10} 250 250)"><path d="M231 106 Q219 67 246 ${i % 3 ? 48 : 32} Q272 63 266 107Z" fill="url(#shell)" stroke="#562218" stroke-width="2"/><path d="M232 88 Q232 71 245 57" fill="none" stroke="#ffd28c" stroke-width="3"/></g>`)}
 <g class="throat"><circle cx="250" cy="250" r="160" fill="url(#depth)" stroke="#401318" stroke-width="9"/>
 ${repeat(3, j => `<g opacity="${1 - j * .25}" transform="rotate(${j * 3} 250 250)">${repeat(64, i => `<path transform="rotate(${i * 5.625} 250 250) translate(0 ${j * 25})" fill="${i % 2 ? '#ffcd81' : '#fff1c1'}" d="M244 92 Q242 112 253 ${119 + i % 5 * 4} L256 93Z"/>`)}</g>`)}
 </g></g></svg>`;
    breach.hidden = false;
    texture([
        [0, 2.4, 58, 33, .32, .61], [.06, 2.1, 136, 56, .29, .43], [.19, 1.8, 350, 240, .21, .23],
        [.32, 1.5, 1450, 900, .09, .16], [.73, 1.45, 93, 26, .17, .37], [.85, 1.2, 740, 490, .12, .17]
    ]);
    if (!reduced) {
        for (let i = 0; i < 110; i++) {
            const grain = document.createElement('span'), side = i % 2 ? 1 : -1;
            const speed = side * (15 + Math.random() * 40), lift = 25 + Math.random() * 60;
            grain.style.cssText = 'position:absolute;left:50%;top:85%;border-radius:50%;background:#ffcf80;width:' + (1 + Math.random() * 5) + 'px;aspect-ratio:1';
            breach.append(grain);
            grain.animate(Array.from({ length: 21 }, (_, k) => {
                const t = k / 20;
                return { transform: 'translate(' + speed * t + 'vmin,' + (95 * t * t - lift * t) + 'vmin)', opacity: 1 - t * t };
            }), { duration: 1550 + Math.random() * 950, delay: 260 + Math.random() * 650, fill: 'both' });
        }
    }
    await wait(reduced ? 650 : 1920);
    cover.classList.add('delivered');
    cover.classList.remove('calling');
    if (reduced)
        await wait(700);
    else
        texture([
            [0, 1.55, 460, 310, .27, .12], [.2, 1.3, 1880, 980, .24, .1],
            [1.46, .36, 2400, 1600, .03, .18], [1.56, .54, 1120, 830, .06, .12],
            [2.05, .63, 3200, 2100, .06, .12], [2.12, .52, 850, 570, .08, .08]
        ]);
}
function animateSurprise(colors, delivery, paint, design, ink) {
    const get = (id) => document.getElementById(id);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const piano = get('piano');
    let track, decoded, playing = false;
    async function startPiano() {
        if (!piano || !bus || track || !playing)
            return;
        try {
            decoded ??= audio.decodeAudioData(Uint8Array.from(atob(piano.textContent), c => c.charCodeAt(0)).buffer);
            const buffer = await decoded;
            if (!playing || track)
                return;
            track = audio.createBufferSource();
            track.buffer = buffer;
            track.connect(bus);
            track.start();
            piano.dataset.playback = "started";
        }
        catch {
            // Unsupported audio must never interrupt the visual reveal.
            decoded = null;
            get('sound').hidden = true;
        }
    }
    let audio, bus, enabled = true, frame;
    for (let i = 0; i < 80; i++) {
        const star = document.createElement('i');
        star.textContent = i % 6 ? '•' : '✦';
        star.style.cssText = 'left:' + Math.random() * 98 + '%;top:' + Math.random() * 97 + '%;font-size:' + (i % 6 ? 7 : 16) + 'px;animation-delay:-' + Math.random() * 4 + 's';
        get('sky').append(star);
    }
    if (!reduced) {
        const symbol = { Valentine: '♥', Mello: '♫', Party: '◆', Disco: '✦', Dune: '' }[design];
        if (symbol !== undefined)
            for (let i = 0; i < 16; i++) {
                const fleck = document.createElement('span');
                fleck.className = 'fleck';
                fleck.textContent = symbol;
                fleck.style.cssText = '--x:' + Math.random() * 100 + '%;--size:' + (10 + Math.random() * 12) + 'px;--speed:' + (13 + Math.random() * 12) + 's;--delay:-' + Math.random() * 24 + 's';
                get('sky').append(fleck);
            }
    }
    function updateSound() {
        if (enabled) {
            try {
                audio ??= new AudioContext();
                audio.resume();
                if (!bus) {
                    bus = audio.createGain();
                    bus.connect(audio.destination);
                }
            }
            catch {
                enabled = false;
            }
        }
        if (bus)
            bus.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, .01);
        get('sound').setAttribute('aria-pressed', String(enabled));
        get('sound').querySelector('span').textContent = enabled ? '●' : '○';
    }
    get('sound').onclick = () => {
        enabled = !enabled;
        updateSound();
        if (enabled && playing && piano)
            startPiano();
    };
    const canvas = document.getElementById('confetti'), ctx = canvas.getContext('2d');
    const eventData = JSON.parse(get('eventData').textContent);
    document.querySelectorAll('article canvas').forEach((ticket, i) => {
        const [section, row, seat] = eventData.seating?.[i] || [];
        const sv = eventData.swedish;
        const labels = [section && (sv ? 'Sektion ' : 'Section ') + section, row && (sv ? 'Rad ' : 'Row ') + row, seat && (sv ? 'Plats ' : 'Seat ') + seat].filter(Boolean);
        if (labels.length)
            ticket.setAttribute('aria-label', labels.join(', ') + (sv ? ' · Ej giltig för entré' : ' · Not valid for entry'));
        paint(ticket.getContext('2d', { willReadFrequently: true }), design, ink, i + 1, eventData, { section, row, seat });
    });
    function confetti() {
        const w = canvas.width = innerWidth, h = canvas.height = innerHeight;
        const hearts = document.body?.classList.contains("Valentine");
        const pieces = Array.from({ length: 180 }, (_, i) => ({ x: i % 2 ? w : 0, v: (i % 2 ? -1 : 1) * w * (.15 + Math.random() * .55), up: h * (.6 + Math.random() * .95), spin: 3 + Math.random() * 9, c: colors[2 + i % 3] }));
        const start = performance.now();
        function tick(now) {
            const t = Math.max(0, (now - start) / (delivery ? 1500 : 1000));
            ctx.clearRect(0, 0, w, h);
            if (t > 3.1)
                return;
            for (const p of pieces) {
                ctx.save();
                ctx.translate(p.x + t * p.v, h * .72 - p.up * t + h * .53 * t * t);
                ctx.rotate(p.spin * t);
                ctx.fillStyle = p.c;
                if (hearts) {
                    ctx.font = '20px Georgia';
                    ctx.fillText('♥', -9, 6);
                }
                else
                    ctx.fillRect(-5, -6, 10 * Math.cos(t * p.spin), 13);
                ctx.restore();
            }
            frame = requestAnimationFrame(tick);
        }
        frame = requestAnimationFrame(tick);
    }
    const wait = ms => new Promise(r => setTimeout(r, ms));
    get('open').onclick = async () => {
        get('open').disabled = true;
        playing = true;
        updateSound();
        if (enabled && piano)
            startPiano();
        if (design === 'Theatre') {
            get('result').hidden = false;
            get('cover').classList.add('go');
            if (!reduced)
                await wait(2500);
        }
        else {
            if (delivery)
                await delivery(get, wait, reduced, () => enabled ? bus : null);
            get('cover').classList.add('go');
            if (!reduced)
                await wait(delivery ? 3050 : 1230);
            get('cover').hidden = true;
            if (!reduced && !delivery) {
                get('number').hidden = false;
                for (const n of [3, 2, 1]) {
                    get('number').textContent = String(n);
                    await wait(550);
                }
            }
        }
        get('cover').hidden = true;
        get('number').hidden = true;
        get('result').hidden = false;
        get('result').querySelector('h1').focus({ preventScroll: true });
        window.scrollTo(0, 0);
        if (!reduced && design !== 'Theatre')
            confetti();
    };
    get('print').onclick = () => window.print();
    get('again').onclick = () => {
        playing = false;
        track?.stop();
        track = null;
        if (piano)
            delete piano.dataset.playback;
        cancelAnimationFrame(frame);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        get('result').hidden = true;
        get('cover').hidden = false;
        if (delivery) {
            get('cover').classList.remove('delivered');
            get('breach').hidden = true;
            get('breach').replaceChildren();
        }
        get('cover').classList.remove('go');
        get('open').disabled = false;
        window.scrollTo(0, 0);
        get('open').focus({ preventScroll: true });
    };
}
