export function notFoundHandler(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  let status = error.statusCode || error.status || res.statusCode;
  if (!Number.isInteger(status) || status < 400 || status > 599) status = 500;
  if (error.code === 11000) status = 409;
  else if (error.name === "ValidationError" || error.name === "CastError") {
    status = 400;
  }
  const duplicateBudget = error.code === 11000 &&
    error.keyPattern?.userId && error.keyPattern?.month && error.keyPattern?.year;
  const duplicateEmail = error.code === 11000 && error.keyPattern?.email;
  const parserError = error.type === "entity.parse.failed";
  const oversizedBody = error.type === "entity.too.large";
  let message = "Internal server error.";
  if (status < 500) {
    if (duplicateBudget) message = "A budget already exists for this month.";
    else if (duplicateEmail) message = "An account with this email already exists.";
    else if (error.code === 11000) message = "A record with these values already exists.";
    else if (parserError) message = "Request body must contain valid JSON.";
    else if (oversizedBody) message = "Request body is too large.";
    else message = error.message || "Invalid request.";
  }

  if (status === 500) {
    console.error("Request failed with an internal server error.", error.name || "Error");
  }

  res.status(status).json({ message });
}

