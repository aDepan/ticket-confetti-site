// Embed 300+ dpi JPEG tickets without resampling. A4 dimensions in points.
function ticketPDF(images, card = false) {
    const chunks = [], offsets = [0], encoder = new TextEncoder();
    let size = 0;
    function write(data) {
        const bytes = typeof data === 'string' ? encoder.encode(data) : data;
        chunks.push(bytes);
        size += bytes.length;
    }
    function object(id, body, stream) {
        offsets[id] = size;
        write(id + ' 0 obj\n<< ' + body + (stream ? ' /Length ' + stream.length : '') + ' >>\n');
        if (stream) {
            write('stream\n');
            write(stream);
            write('\nendstream\n');
        }
        write('endobj\n');
    }
    write('%PDF-1.4\n');
    const pages = Math.ceil(images.length / 3);
    object(1, '/Type /Catalog /Pages 2 0 R');
    object(2, '/Type /Pages /Count ' + pages + ' /Kids [' + Array.from({ length: pages }, (_, i) => (3 + 2 * i) + ' 0 R').join(' ') + ']');
    for (let i = 0; i < pages; i++) {
        const id = 3 + 2 * i;
        let refs = '', commands = '';
        images.slice(3 * i, 3 * i + 3).forEach((img, j) => {
            const ref = 3 + 2 * pages + 3 * i + j;
            object(ref, '/Type /XObject /Subtype /Image /Width ' + (card ? '1500 /Height 2100' : '2250 /Height 960') + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', img);
            refs += '/T' + j + ' ' + ref + ' 0 R ';
            commands += card ? 'q 360 0 0 504 117.64 168.945 cm /T0 Do Q\n' : 'q 531 0 0 226.56 32 ' + (568 - 254 * j) + ' cm /T' + j + ' Do Q\n';
        });
        object(id, '/Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << ' + refs + '>> >> /Contents ' + (id + 1) + ' 0 R');
        object(id + 1, '', encoder.encode(commands));
    }
    const start = size;
    write('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
    for (const n of offsets.slice(1))
        write(String(n).padStart(10, '0') + ' 00000 n \n');
    write('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF');
    return new Blob(chunks, { type: 'application/pdf' });
}
