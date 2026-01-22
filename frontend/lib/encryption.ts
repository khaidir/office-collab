import forge from 'node-forge';

export const encryptMessage = (message: string, publicKeyPem: string): string => {
    const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
    const encrypted = publicKey.encrypt(message, 'RSA-OAEP', {
        md: forge.md.sha256.create(),
    });
    return forge.util.encode64(encrypted);
};

export const decryptMessage = (encryptedB64: string, privateKeyPem: string): string => {
    try {
        const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
        const encrypted = forge.util.decode64(encryptedB64);
        const decrypted = privateKey.decrypt(encrypted, 'RSA-OAEP', {
            md: forge.md.sha256.create(),
        });
        return decrypted;
    } catch (error) {
        console.error('Decryption failed', error);
        return 'Decryption Error';
    }
};
