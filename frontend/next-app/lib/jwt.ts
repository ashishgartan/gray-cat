const ENV_NAME = "JWT_SECRET";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(`Missing ${ENV_NAME} environment variable`);
  }
  return secret;
}

/**
 * Lazy secret key initialization: This avoids crashing the entire module
 * at import time if the secret is missing.
 */
let _decoded_secret: Uint8Array | null = null;

export const getJwtSecret = () => {
  if (!_decoded_secret) {
    _decoded_secret = new TextEncoder().encode(getSecret());
  }
  return _decoded_secret;
};



