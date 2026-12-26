import { ZodError } from "zod";

/**
 * Application HTTP error with explicit status code and machine-readable code.
 */
export class HttpError extends Error {
  constructor(statusCode, message, code = "HttpError", details = undefined) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Fallback middleware for unmatched Express routes.
 */
export function notFoundHandler(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NotFoundError"));
}

/**
 * Centralized Express error handler translating validation, JSON syntax,
 * and application errors into consistent JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "ValidationError",
      message: "Invalid request parameters.",
      details: err.issues.map((issue) => ({
        path: issue.path.join(".") || "(root)",
        message: issue.message
      }))
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "BadRequestError",
      message: "Malformed JSON request body."
    });
  }

  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {})
    });
  }

  const statusCode = typeof err?.statusCode === "number" ? err.statusCode : 500;
  const message = statusCode >= 500 ? "Internal server error." : (err?.message || "Request failed.");

  if (statusCode >= 500) {
    console.error("Unhandled Express error:", err);
  }

  return res.status(statusCode).json({
    error: statusCode >= 500 ? "InternalServerError" : "RequestError",
    message
  });
}
