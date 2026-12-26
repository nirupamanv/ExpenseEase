import bcrypt from "bcryptjs";
import User from "../models/User.js";
import {
  AUTH_COOKIE,
  authCookieOptions,
  createAuthToken,
  normalizeEmail,
  validateLogin,
  validateRegistration
} from "../utils/auth.js";

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    const validationError = validateRegistration({ name, email, password });
    if (validationError) {
      res.status(400);
      throw new Error(validationError);
    }

    const normalizedEmail = normalizeEmail(email);
    const exists = await User.exists({ email: normalizedEmail });
    if (exists) {
      res.status(409);
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    const token = createAuthToken(user.id);
    res.cookie(AUTH_COOKIE, token, authCookieOptions());
    return res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    const validationError = validateLogin({ email, password });
    if (validationError) {
      res.status(400);
      throw new Error(validationError);
    }

    const user = await User.findOne({ email: normalizeEmail(email) }).select("+passwordHash");
    const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      res.status(401);
      throw new Error("Email or password is incorrect.");
    }

    const token = createAuthToken(user.id);
    res.cookie(AUTH_COOKIE, token, authCookieOptions());
    return res.status(200).json({
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE, { ...authCookieOptions(), maxAge: undefined });
  return res.status(200).json({ message: "Logged out successfully." });
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("name email");
    if (!user) {
      res.status(401);
      throw new Error("Authentication required.");
    }
    return res.status(200).json({
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

