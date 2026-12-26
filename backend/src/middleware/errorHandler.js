export function notFoundHandler(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  let status = res.statusCode >= 400 ? res.statusCode : 500;
  if (error.code === 11000) {
    status = 409;
  } else if (error.name === "ValidationError" || error.name === "CastError") {
    status = 400;
  }
  const message = status === 500
    ? "Internal server error."
    : error.code === 11000
      ? "An account with this email already exists."
      : error.message;

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({ message });
}

