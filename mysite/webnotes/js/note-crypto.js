const ENCRYPTED_NOTE_PREFIX = 'kx38e1:v1';
const PBKDF2_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const AES_GCM_TAG_BYTES = 16;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

function getWebCrypto() {
  if (!window.crypto?.subtle) {
    throw new Error('Web Crypto is unavailable. Use HTTPS or localhost.');
  }
  return window.crypto;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  let binary;
  try {
    binary = atob(value);
  } catch {
    throw new Error('Encrypted note contains invalid Base64 data.');
  }

  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

async function deriveEncryptionKey(passphrase, salt) {
  const cryptoApi = getWebCrypto();
  const keyMaterial = await cryptoApi.subtle.importKey(
    'raw',
    textEncoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return cryptoApi.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptText(noteText, encryptionKey) {
  if (typeof noteText !== 'string') {
    throw new TypeError('Note text must be a string.');
  }
  if (typeof encryptionKey !== 'string' || encryptionKey.length === 0) {
    throw new Error('Encryption key must not be empty.');
  }

  const cryptoApi = getWebCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = cryptoApi.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveEncryptionKey(encryptionKey, salt);

  const ciphertext = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    textEncoder.encode(noteText),
  );

  return [
    ENCRYPTED_NOTE_PREFIX,
    bytesToBase64(salt),
    bytesToBase64(iv),
    bytesToBase64(new Uint8Array(ciphertext)),
  ].join('.');
}

export async function decryptText(encryptedText, encryptionKey) {
  if (typeof encryptedText !== 'string') {
    throw new TypeError('Encrypted note must be a string.');
  }
  if (typeof encryptionKey !== 'string' || encryptionKey.length === 0) {
    throw new Error('Encryption key must not be empty.');
  }

  const parts = encryptedText.split('.');
  if (parts.length !== 4 || parts[0] !== ENCRYPTED_NOTE_PREFIX) {
    throw new Error('Unsupported or invalid encrypted note format.');
  }

  const salt = base64ToBytes(parts[1]);
  const iv = base64ToBytes(parts[2]);
  const ciphertext = base64ToBytes(parts[3]);

  if (
    salt.length !== SALT_BYTES ||
    iv.length !== IV_BYTES ||
    ciphertext.length < AES_GCM_TAG_BYTES
  ) {
    throw new Error('Encrypted note data is incomplete or invalid.');
  }

  const cryptoApi = getWebCrypto();
  const key = await deriveEncryptionKey(encryptionKey, salt);

  let plaintext;
  try {
    plaintext = await cryptoApi.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'OperationError') {
      throw new Error('Incorrect encryption key or encrypted note is damaged.');
    }
    throw error;
  }

  return textDecoder.decode(plaintext);
}
