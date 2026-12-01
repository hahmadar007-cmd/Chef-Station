const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const COOKIE_NAME = "chef_station_admin";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    const err = new Error(
      "JWT_SECRET environment variable must be configured (min 16 chars)."
    );
    err.category = "missing_env";
    err.code = "ENV_JWT_SECRET_MISSING";
    throw err;
  }
  return secret;
}

async function verifyAdminCredentials(username, password) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedHash = process.env.ADMIN_PASSWORD_HASH;
  const expectedPlain = process.env.ADMIN_PASSWORD;

  if (!expectedUser || (!expectedHash && !expectedPlain)) {
    const err = new Error(
      "Admin credentials are not configured in server environment."
    );
    err.category = "missing_env";
    err.code = "ENV_ADMIN_CREDENTIALS_MISSING";
    throw err;
  }

  if (username !== expectedUser) {
    return false;
  }

  if (expectedHash) {
    return bcrypt.compare(password, expectedHash);
  }

  // Constant-time comparison via SHA-256 digests
  const a = crypto.createHash("sha256").update(String(password)).digest();
  const b = crypto.createHash("sha256").update(String(expectedPlain)).digest();
  return crypto.timingSafeEqual(a, b);
}

function signAdminToken(username) {
  return jwt.sign({ role: "admin", username }, getJwtSecret(), {
    expiresIn: "12h",
  });
}

function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: "Authentication required." });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded?.role !== "admin") {
      return res.status(403).json({ error: "Forbidden." });
    }
    req.admin = decoded;
    return next();
  } catch (_err) {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

module.exports = {
  COOKIE_NAME,
  verifyAdminCredentials,
  signAdminToken,
  requireAdmin,
};
