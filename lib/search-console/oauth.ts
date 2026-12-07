import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export const GOOGLE_SEARCH_CONSOLE_SCOPE =
  "https://www.googleapis.com/auth/webmasters.readonly";

export function getEncryptionKey(): Buffer {
  const raw = process.env.SEARCH_CONSOLE_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new Error("SEARCH_CONSOLE_TOKEN_ENCRYPTION_KEY is not configured.");

  const key = /^[a-f0-9]{64}$/i.test(raw)
    ? Buffer.from(raw, "hex")
    : Buffer.from(raw, "base64");

  if (key.length !== 32) {
    throw new Error("SEARCH_CONSOLE_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes.");
  }

  return key;
}

export function encryptRefreshToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_SEARCH_CONSOLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_SEARCH_CONSOLE_CLIENT_SECRET;
  const redirectUri =
    process.env.GOOGLE_SEARCH_CONSOLE_REDIRECT_URI ??
    "https://www.glawnaturale.com/api/search-console/oauth/callback";

  if (!clientId || !clientSecret) {
    throw new Error("Google Search Console OAuth credentials are not configured.");
  }

  return { clientId, clientSecret, redirectUri };
}


export function decryptRefreshToken(value: string): string {
  const [version, ivEncoded, tagEncoded, encryptedEncoded] = value.split(".");
  if (version !== "v1" || !ivEncoded || !tagEncoded || !encryptedEncoded) {
    throw new Error("Stored Google refresh token has an unsupported format.");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivEncoded, "base64url")
  );
  decipher.setAuthTag(Buffer.from(tagEncoded, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedEncoded, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
