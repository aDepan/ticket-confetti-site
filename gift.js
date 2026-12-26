let gift;
function openOptions(data) {
    gift = data;
    $('markStatus').textContent = '';
    const [design, count, title, venue, date, time, greeting, extra] = data;
    const invitation = Object.hasOwn(occasions, design);
    const seats = invitation ? [] : extra;
    const groups = [];
    for (const [section, row, seat] of seats || []) {
        const last = groups.at(-1);
        if (last && seat && last.seats[0] && section === last.section && row === last.row)
            last.seats.push(seat);
        else
            groups.push({ section, row, seats: [seat] });
    }
    const summary = $('summary');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const countLabel = document.createElement('span');
    countLabel.textContent = Object.hasOwn(occasions, design) ? 'Invitation' : count + (count === 1 ? ' ticket' : ' tickets');
    heading.append(countLabel);
    const seating = document.createElement('div');
    seating.className = 'seating';
    seating.hidden = Object.hasOwn(occasions, design);
    seating.textContent = groups.map(({ section, row, seats }) => [
        section && 'Section ' + section, row && 'Row ' + row,
        seats[0] && (seats.length > 1 ? 'Seats ' : 'Seat ') + seats.join(', ')
    ].filter(Boolean).join(' · ') || 'Unassigned').join('\n') || 'Seating not included.';
    summary.replaceChildren(heading, [venue, date, time, design === title ? '' : design].filter(Boolean).join(' · '), greeting ? '\n“' + greeting + '”' : '', invitation ? '\n' + (extra || (data[8] === 'sv' ? swedishMessages : invitationMessages)[design]) : '', seating);
    prepareShare();
    $('options').showModal();
    $('shareBody').scrollTop = 0;
}
$('close').onclick = () => $('options').close();
$('copy').onclick = async () => {
    try {
        await navigator.clipboard.writeText($('url').value);
        $('feedback').textContent = 'Gift link copied.';
        recordAction('Link copied');
    }
    catch {
        $('url').select();
        $('feedback').textContent = 'Copy the selected link.';
    }
};
function showGift(data, preview = false) {
    $('editor').hidden = true;
    $('player').hidden = false;
    $('back').hidden = !preview;
    $('player').querySelector('iframe').srcdoc = surprisePage(data);
}
$('preview').onclick = () => { $('options').close(); showGift(gift, true); };
$('back').onclick = () => {
    $('player').querySelector('iframe').srcdoc = '';
    $('player').hidden = true;
    $('editor').hidden = false;
};
$('offline').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([surprisePage(gift)], { type: 'text/html;charset=utf-8' }));
    link.download = 'Surprise.html';
    recordAction('HTML exported');
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
};
