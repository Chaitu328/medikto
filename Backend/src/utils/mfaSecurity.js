const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { generateSecret, generateURI, verifySync } = require("otplib");
const QRCode = require("qrcode");

const MFA_ISSUER = "Medikto";
const MFA_CHALLENGE_PURPOSE = "mfa_challenge";

/**
 * Derives a 32-byte AES-256 key from MFA_ENC_KEY (or falls back to JWT_SECRET if not yet set).
 */
function getEncryptionKey() {
  const raw = process.env.MFA_ENC_KEY || process.env.JWT_SECRET;
  if (!raw) {
    throw new Error("MFA_ENC_KEY or JWT_SECRET must be set to encrypt MFA secrets.");
  }
  return crypto.createHash("sha256").update(String(raw)).digest();
}

/**
 * Encrypts a plaintext TOTP secret using AES-256-GCM (Node built-in crypto, zero cost).
 */
function encryptSecret(plaintext) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypts an AES-256-GCM encrypted TOTP secret.
 */
function decryptSecret(payload) {
  if (!payload || typeof payload !== "string") return null;
  const parts = payload.split(":");
  if (parts.length !== 3) return null;
  const [ivHex, tagHex, dataHex] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/**
 * Generates a fresh TOTP secret, encrypted secret, otpauth URI, and QR code data URL.
 */
async function generateMfaSetup(account) {
  const secret = generateSecret();
  const label = account.email || account.phone || account._id.toString();
  const otpauthUrl = generateURI({
    issuer: MFA_ISSUER,
    label,
    secret,
  });
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
    width: 240,
    margin: 2,
  });

  return {
    secret,
    encryptedSecret: encryptSecret(secret),
    otpauthUrl,
    qrCodeDataUrl,
  };
}

/**
 * Verifies a 6-digit TOTP code against an encrypted secret (allows ±30s clock skew).
 */
function verifyTotpCode(encryptedSecret, rawCode) {
  if (!encryptedSecret || !rawCode) return false;
  const cleanCode = String(rawCode).replace(/\s+/g, "").trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;

  const secret = decryptSecret(encryptedSecret);
  if (!secret) return false;

  try {
    const result = verifySync({
      token: cleanCode,
      secret,
      epochTolerance: 30,
    });
    return Boolean(result && result.valid);
  } catch {
    return false;
  }
}

function hashRecoveryCode(code) {
  const normalized = String(code).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return crypto
    .createHmac("sha256", getEncryptionKey())
    .update(normalized)
    .digest("hex");
}

/**
 * Generates 10 single-use recovery codes (XXXX-XXXX) and their HMAC-SHA256 hashes.
 */
function generateRecoveryCodes(count = 10) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const plainCodes = [];
  const hashedCodes = [];

  for (let i = 0; i < count; i++) {
    let raw = "";
    for (let j = 0; j < 8; j++) {
      raw += alphabet[crypto.randomInt(alphabet.length)];
    }
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4)}`;
    plainCodes.push(formatted);
    hashedCodes.push(hashRecoveryCode(formatted));
  }

  return { plainCodes, hashedCodes };
}

/**
 * Checks a recovery code against stored hashes. If matched, removes it (single-use).
 */
function consumeRecoveryCode(storedHashes, rawInput) {
  if (!Array.isArray(storedHashes) || storedHashes.length === 0 || !rawInput) {
    return { matched: false, remainingCodes: storedHashes || [] };
  }

  const candidateHash = hashRecoveryCode(rawInput);
  const candidateBuf = Buffer.from(candidateHash, "hex");

  let matchedIndex = -1;
  for (let i = 0; i < storedHashes.length; i++) {
    const storedBuf = Buffer.from(storedHashes[i], "hex");
    if (
      storedBuf.length === candidateBuf.length &&
      crypto.timingSafeEqual(storedBuf, candidateBuf)
    ) {
      matchedIndex = i;
      break;
    }
  }

  if (matchedIndex === -1) {
    return { matched: false, remainingCodes: storedHashes };
  }

  const remainingCodes = storedHashes.filter((_, idx) => idx !== matchedIndex);
  return { matched: true, remainingCodes };
}

/**
 * Issues a short-lived 5-minute MFA challenge token (rejected by standard auth middleware).
 */
function signMfaChallengeToken(account) {
  return jwt.sign(
    {
      id: account._id.toString(),
      role: account.role,
      purpose: MFA_CHALLENGE_PURPOSE,
      tokenVersion: account.tokenVersion ?? 0,
    },
    process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );
}

/**
 * Verifies an MFA challenge token and confirms its purpose.
 */
function verifyMfaChallengeToken(mfaToken) {
  const decoded = jwt.verify(mfaToken, process.env.JWT_SECRET);
  if (decoded.purpose !== MFA_CHALLENGE_PURPOSE) {
    throw new Error("Invalid MFA challenge token");
  }
  return decoded;
}

module.exports = {
  MFA_ISSUER,
  MFA_CHALLENGE_PURPOSE,
  encryptSecret,
  decryptSecret,
  generateMfaSetup,
  verifyTotpCode,
  generateRecoveryCodes,
  consumeRecoveryCode,
  signMfaChallengeToken,
  verifyMfaChallengeToken,
};
