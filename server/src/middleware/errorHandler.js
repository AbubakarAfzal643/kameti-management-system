export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) {
    return res.status(409).json({ message: "A record with this unique value already exists." });
  }
  const status = err.status || 500;
  const message = err.message || "Unexpected server error";
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({ message });
}

export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
