export function requireOrigin(req, res, next) {
  const expectedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
  if (req.get("Origin") !== expectedOrigin) {
    res.status(403);
    return next(new Error("Request origin is not allowed."));
  }
  return next();
}

