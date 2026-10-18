import { Router } from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "kameti_secure_jwt_secret_key_2026";

/**
 * POST /api/auth/login
 * Validates the single access code against backend environment variables.
 * Returns JWT token and role ('admin' or 'member').
 * Does NOT expose secrets or codes in responses.
 */
router.post("/login", (req, res) => {
  const code = String(req.body?.code || "").trim();

  if (!code) {
    return res.status(400).json({
      success: false,
      message: "Please enter your access code.",
    });
  }

  const adminCode = String(process.env.ADMIN_CODE || "admin123").trim();
  const memberCode = String(process.env.MEMBER_CODE || "member123").trim();

  if (code === adminCode) {
    const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({
      success: true,
      role: "admin",
      token,
      message: "Admin authentication successful",
    });
  }

  if (code === memberCode) {
    const token = jwt.sign({ role: "member" }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({
      success: true,
      role: "member",
      token,
      message: "Member authentication successful",
    });
  }

  return res.status(401).json({
    success: false,
    message: "Invalid access code. Please check with your Kameti organizer.",
  });
});

/**
 * GET /api/auth/me
 * Validates active session and returns user role.
 */
router.get("/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    role: req.user.role,
  });
});

export default router;
