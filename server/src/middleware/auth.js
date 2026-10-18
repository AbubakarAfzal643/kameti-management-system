import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "kameti_secure_jwt_secret_key_2026";

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }
  if (req.query && req.query.token) {
    return String(req.query.token);
  }
  return null;
}

/**
 * Middleware to extract and verify JWT token from Authorization header or query parameter.
 * Populates req.user if token is valid.
 */
export function verifyToken(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (_err) {
    req.user = null;
    next();
  }
}

/**
 * Middleware requiring valid login for either role (Admin or Member).
 * Returns 401 Unauthorized if not authenticated.
 */
export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in with your access code.",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (_err) {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid. Please log in again.",
    });
  }
}

/**
 * Middleware requiring Admin role.
 * Returns 401 if unauthenticated, 403 if Member attempts administrative operation.
 */
export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Admin privileges are required for this action.",
      });
    }
    next();
  });
}
