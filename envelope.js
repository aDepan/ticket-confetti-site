// Public wire format: v2 = mode.id.seed[.sealed]. Hosted readers never send
// seed or password to the service. In protected mode seed is the KDF salt.
const envelopeCrypto = (() => {
    const utf8 = new TextEncoder();
    const bytes = n => crypto.getRandomValues(new Uint8Array(n));
    const pack = b => btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    function unpack(s) {
        if (typeof s !== 'string' || !s.length || s.length > 4600 || !/^[a-zA-Z0-9_-]+$/.test(s))
            throw Error();
        const b = Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
        if (pack(b) !== s)
            throw Error();
        return b;
    }
    function parse(token) {
        if (typeof token !== 'string' || token.length > 4700)
            throw Error();
        const parts = token.split('.');
        const [mode, id, seed, body] = parts;
        if (!/^[ps]$/.test(mode) || unpack(id).length !== 24 || unpack(seed).length !== 32 ||
            (parts.length !== 3 && parts.length !== 4) || parts.length === 4 && unpack(body).length < 29)
            throw Error();
        return { mode, id, seed, body };
    }
    async function key(mode, seed, password) {
        const algo = { name: 'AES-GCM', length: 256 };
        const use = ['encrypt', 'decrypt'];
        if (mode === 's')
            return crypto.subtle.importKey('raw', unpack(seed), algo, false, use);
        if (typeof password !== 'string' || password.trim().length < 12 || password.length > 128)
            throw Error();
        const source = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey']);
        return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unpack(seed), iterations: 600000 }, source, algo, false, use);
    }
    const params = (mode, id, iv) => ({ name: 'AES-GCM', iv, additionalData: utf8.encode('ticket-confetti:v2:' + mode + ':' + id) });
    async function seal(data, password = null) {
        const mode = password === null ? 's' : 'p', id = pack(bytes(24)), seed = pack(bytes(32)), iv = bytes(12);
        const plain = utf8.encode(encodeGift(decodeGift(encodeGift(data))));
        const enc = await crypto.subtle.encrypt(params(mode, id, iv), await key(mode, seed, password), plain);
        return { id, token: [mode, id, seed].join('.'), body: pack([...iv, ...new Uint8Array(enc)]) };
    }
    async function open(token, password, remote) {
        const { mode, id, seed, body } = parse(token);
        const b = unpack(body ?? remote);
        const plain = await crypto.subtle.decrypt(params(mode, id, b.slice(0, 12)), await key(mode, seed, password), b.slice(12));
        return decodeGift(new TextDecoder('utf-8', { fatal: true }).decode(plain));
    }
    return { parse, seal, open };
})();
