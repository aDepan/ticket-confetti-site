const publicFields = ['title', 'venue', 'date', 'time', 'greeting'];
const limits = [55, 58, 28, 12, 80];
function encodeGift(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
function decodeGift(token) {
    if (!/^[A-Za-z0-9_-]{1,3400}$/.test(token))
        throw Error();
    const bytes = Uint8Array.from(atob(token.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!Array.isArray(data) || ![6, 7, 8, 9].includes(data.length))
        throw Error();
    if (data.length === 9 && data[8] !== 'sv')
        throw Error();
    const [design, n, ...values] = data.slice(0, 7);
    if (Object.hasOwn(occasions, design)) {
        if (n !== 1)
            throw Error();
        const message = data[7];
        if ((data.length === 8 || message !== null && data.length === 9) && (typeof message !== 'string' || message.length > invitationMessageLimit || /[\x00-\x09\x0b-\x1f]/.test(message)))
            throw Error();
    }
    else if (data.length === 8 || data.length === 9 && data[7] !== null) {
        const seating = data[7];
        if (!Array.isArray(seating) || seating.length !== n || seating.some(entry => !Array.isArray(entry) || entry.length !== 3 || entry.some((v, i) => typeof v !== 'string' || v.length > [12, 8, 10][i] || /[\x00-\x1f]/.test(v))))
            throw Error();
    }
    if (!Object.keys(themes).includes(design) || !Number.isInteger(n) || n < 1 || n > 12 ||
        values.some((v, i) => typeof v !== 'string' || v.length > limits[i] || /[\x00-\x1f]/.test(v)) || !values[0].trim())
        throw Error();
    return data;
}
