function qrCard() {
    const card = $('qrCanvas'), c = card.getContext('2d');
    let code;
    function drawCard() {
        if (!code)
            return;
        const [paper, ink, ...colors] = themes[gift[0]];
        c.fillStyle = paper;
        c.fillRect(0, 0, 1500, 2100);
        c.strokeStyle = ink;
        c.lineWidth = 3;
        c.beginPath();
        c.roundRect(44, 44, 1412, 2012, 56);
        c.stroke();
        c.textAlign = 'center';
        function text(str, y, font, width = 1250) {
            c.fillStyle = ink;
            c.font = font;
            c.fillText(str, 750, y, width);
        }
        for (const side of [-1, 1])
            for (let i = 0; i < 15; i++) {
                c.save();
                c.translate(750 + side * (615 + 31 * Math.cos(i * 13.4)), 139 + i * 128);
                c.rotate(i * 2.7 * side);
                c.fillStyle = colors[i % 3];
                if (i % 3 === 0) {
                    c.beginPath();
                    c.arc(0, 0, 13, 0, 7);
                    c.fill();
                }
                else if (i % 3 === 1)
                    c.fillRect(-10, -25, 20, 50);
                else {
                    c.font = 'bold 54px Georgia';
                    c.fillText('✦', 0, 17);
                }
                c.restore();
            }
        const sv = gift[8] === 'sv';
        $('cardCaption').placeholder = sv ? 'En överraskning till dig' : 'A surprise for you';
        text(sv ? '✦    E N   G Å V A   T I L L   D I G    ✦' : '✦    S P E C I A L   D E L I V E R Y    ✦', 172, 'bold 38px Arial');
        text(value('cardCaption') || $('cardCaption').placeholder, 362, 'italic bold 118px Georgia', 1090);
        const n = code.getModuleCount(), size = Math.floor(1080 / (n + 8)), side = size * n;
        const x = Math.floor((1500 - side) / 2), y = Math.floor(1030 - side / 2);
        c.fillStyle = '#fff';
        c.beginPath();
        c.roundRect(191, 471, 1118, 1118, 42);
        c.fill();
        c.fillStyle = '#161421';
        for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++)
                if (code.isDark(i, j))
                    c.fillRect(x + j * size, y + i * size, size, size);
        text(sv ? 'Skanna för att öppna din present' : 'Scan to open your gift', 1748, 'bold 65px Georgia');
        text(sv ? ($('access').value === 'p' ? 'Du behöver också lösenfrasen.' : 'Rikta mobilkameran mot koden.') : $('access').value === 'p' ? 'You’ll also need the separate passphrase.' : 'Point your phone camera at the code.', 1836, '40px Arial', 1060);
        c.save();
        c.setLineDash([12, 12]);
        c.beginPath();
        c.moveTo(170, 1910);
        c.lineTo(1330, 1910);
        c.stroke();
        c.restore();
        text(sv ? 'T I C K E T   C O N F E T T I     /     P R E S E N T' : 'T I C K E T   C O N F E T T I     /     G I F T   O N L Y', 1996, 'bold 29px Arial');
    }
    function resetCard() {
        code = null;
        $('qrView').hidden = true;
        $('cardCaption').value = '';
        c.clearRect(0, 0, 1500, 2100);
    }
    $('options').addEventListener('close', resetCard);
    $('qrBack').onclick = () => { $('qrView').hidden = true; $('qrShow').focus(); };
    $('cardCaption').oninput = drawCard;
    $('qrShow').onclick = () => {
        const url = $('url').value;
        if (!url)
            return;
        try {
            const next = new GiftQR(0, 0);
            next.addData(url);
            next.make();
            code = next;
        }
        catch {
            $('feedback').textContent = ui('This link is too long for a QR code. Shorten the greeting or share the link directly.');
            return;
        }
        drawCard();
        $('qrView').hidden = false;
        $('qrHint').textContent = location.protocol !== 'https:' ? ui('Local preview only. Generate a new QR on the live site for another device.') :
            $('access').value === 'p' ? ui('Send the passphrase separately. It is not printed on the card.') : ui('Anyone with this card can open the gift. Keep it private.');
        $('shareBody').scrollTop = 0;
        $('qrBack').focus({ preventScroll: true });
    };
    function download(pdf) {
        if (!code || !$('url').value)
            return;
        const a = document.createElement('a');
        if (pdf) {
            const image = Uint8Array.from(atob(card.toDataURL('image/jpeg', .99).split(',')[1]), ch => ch.charCodeAt(0));
            a.href = URL.createObjectURL(ticketPDF([image], true));
            setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        }
        else
            a.href = card.toDataURL();
        a.download = 'Surprise-QR.' + (pdf ? 'pdf' : 'png');
        a.click();
        recordAction('QR exported');
    }
    $('qrPdf').onclick = () => download(true);
    $('qrPng').onclick = () => download(false);
}
qrCard();
