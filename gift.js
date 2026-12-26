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
    countLabel.textContent = Object.hasOwn(occasions, design) ? ui('Invitation') : ticketLabel(count);
    heading.append(countLabel);
    const seating = document.createElement('div');
    seating.className = 'seating';
    seating.hidden = Object.hasOwn(occasions, design);
    seating.textContent = groups.map(({ section, row, seats }) => [
        section && ui('Section') + ' ' + section, row && ui('Row') + ' ' + row,
        seats[0] && ui(seats.length > 1 ? 'Seats' : 'Seat') + ' ' + seats.join(', ')
    ].filter(Boolean).join(' · ') || ui('Unassigned')).join('\n') || ui('Seating not included.');
    summary.replaceChildren(heading, [venue, date, time, design === title ? '' : ui(design)].filter(Boolean).join(' · '), greeting ? '\n“' + greeting + '”' : '', invitation ? '\n' + (extra || (data[8] === 'sv' ? swedishMessages : invitationMessages)[design]) : '', seating);
    prepareShare();
    $('options').showModal();
    $('shareBody').scrollTop = 0;
}
$('close').onclick = () => $('options').close();
$('copy').onclick = async () => {
    try {
        await navigator.clipboard.writeText($('url').value);
        $('feedback').textContent = ui('Gift link copied.');
        recordAction('Link copied');
    }
    catch {
        $('url').select();
        $('feedback').textContent = ui('Copy the selected link.');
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
