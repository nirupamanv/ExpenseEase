import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "expenseease_token";
export const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function validateRegistration({ name, email, password }) {
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    return "Name must be between 2 and 80 characters.";
  }
  if (typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      email.trim().length > 254) {
    return "Enter a valid email address.";
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return "Password must be between 8 and 128 characters.";
  }
  return null;
}

export function validateLogin({ email, password }) {
  if (typeof email !== "string" || !email.trim() || email.trim().length > 254 ||
      typeof password !== "string" || !password || password.length > 128) {
    return "Enter a valid email and password.";
  }
  return null;
}

export function createAuthToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters.");
  }
  return jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE_MS
  };
}

