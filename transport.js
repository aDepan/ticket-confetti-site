const service = document.querySelector('meta[name="firebase-project"]')?.content;
let transport;
async function api(payload) {
    if (!service)
        throw Error('Firebase is not configured');
    transport ??= import('./firebase.min.js').then(({ connect }) => connect({
        projectId: service, apiKey: document.querySelector('meta[name="firebase-key"]').content
    }, service === 'demo-ticket-confetti'));
    return (await transport)(payload);
}
