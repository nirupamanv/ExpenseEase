import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const token = req.cookies?.expenseease_token;
  if (!token) {
    res.status(401);
    return next(new Error("Authentication required."));
  }

  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    return next(new Error("JWT_SECRET must contain at least 32 characters."));
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload.sub !== "string") {
      res.status(401);
      return next(new Error("Invalid authentication token."));
    }
    req.userId = payload.sub;
    return next();
  } catch {
    res.status(401);
    return next(new Error("Invalid or expired authentication token."));
  }
}

