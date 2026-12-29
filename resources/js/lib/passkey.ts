function base64UrlToBuffer(base64Url: string): ArrayBuffer {
    const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
    const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i += 1) {
        bytes[i] = raw.charCodeAt(i);
    }
    return bytes.buffer;
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i += 1) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function getCsrfToken(): string {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export function isPasskeySupported(): boolean {
    return typeof window !== 'undefined' && typeof window.PublicKeyCredential !== 'undefined';
}

export async function authenticateWithPasskey(loginHint?: string): Promise<string> {
    if (!isPasskeySupported()) {
        throw new Error('Browser does not support Passkeys.');
    }

    const optRes = await fetch('/passkeys/login/options', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
        },
        body: JSON.stringify({ login: loginHint || '' }),
    });

    if (!optRes.ok) {
        throw new Error('Failed to start passkey authentication.');
    }

    const options = await optRes.json();
    const credential = (await navigator.credentials.get({
        publicKey: {
            challenge: base64UrlToBuffer(options.challenge),
            rpId: options.rpId,
            timeout: options.timeout,
            userVerification: options.userVerification,
            allowCredentials: (options.allowCredentials || []).map((c: { type: 'public-key'; id: string }) => ({
                type: c.type,
                id: base64UrlToBuffer(c.id),
            })),
        },
    })) as PublicKeyCredential | null;

    if (!credential) {
        throw new Error('Passkey authentication was cancelled.');
    }

    const assertion = credential.response as AuthenticatorAssertionResponse;
    const verifyRes = await fetch('/passkeys/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
        },
        body: JSON.stringify({
            id: credential.id,
            clientDataJSON: bufferToBase64Url(assertion.clientDataJSON),
            authenticatorData: bufferToBase64Url(assertion.authenticatorData),
            signature: bufferToBase64Url(assertion.signature),
        }),
    });

    const data = await verifyRes.json();
    if (!verifyRes.ok) {
        throw new Error(data.message || 'Passkey verification failed.');
    }

    return data.redirect || '/';
}

export async function registerPasskey(deviceName?: string): Promise<{ id: number; name: string }> {
    if (!isPasskeySupported()) {
        throw new Error('Browser does not support Passkeys.');
    }

    const optRes = await fetch('/passkeys/register/options', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
        },
    });

    if (!optRes.ok) {
        throw new Error('Failed to prepare passkey registration.');
    }

    const options = await optRes.json();
    const credential = (await navigator.credentials.create({
        publicKey: {
            ...options,
            challenge: base64UrlToBuffer(options.challenge),
            user: {
                ...options.user,
                id: base64UrlToBuffer(options.user.id),
            },
            excludeCredentials: (options.excludeCredentials || []).map((c: { type: 'public-key'; id: string }) => ({
                type: c.type,
                id: base64UrlToBuffer(c.id),
            })),
        },
    })) as PublicKeyCredential | null;

    if (!credential) {
        throw new Error('Passkey registration was cancelled.');
    }

    const attestation = credential.response as AuthenticatorAttestationResponse;
    const publicKeyBuffer = attestation.getPublicKey?.();
    if (!publicKeyBuffer) {
        throw new Error('Your browser could not export the public key for this passkey.');
    }

    const saveRes = await fetch('/passkeys/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': getCsrfToken(),
            Accept: 'application/json',
        },
        body: JSON.stringify({
            id: credential.id,
            name: deviceName || navigator.platform || 'Device Passkey',
            clientDataJSON: bufferToBase64Url(attestation.clientDataJSON),
            publicKey: bufferToBase64Url(publicKeyBuffer),
        }),
    });

    const data = await saveRes.json();
    if (!saveRes.ok) {
        throw new Error(data.message || 'Failed to save passkey.');
    }

    return data.passkey;
}
