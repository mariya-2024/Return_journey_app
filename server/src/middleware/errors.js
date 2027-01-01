export function notFoundHandler(_request, response) {
  response.status(404).json({ error: "Resource not found." });
}

export function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({ error: "Request body must be valid JSON." });
  }

  if (error?.code === 11000 && error?.keyPattern?.email) {
    return response.status(409).json({ error: "An account with this email already exists." });
  }

  if (
    error?.code === 11000 &&
    error?.keyPattern?.journey &&
    error?.keyPattern?.passenger
  ) {
    return response.status(409).json({
      error: "You already have a pending request for this journey.",
    });
  }

  if (error?.name === "CastError") {
    return response.status(400).json({ error: "Submitted identifier is not valid." });
  }

  if (error?.name === "ValidationError") {
    return response.status(400).json({ error: "Submitted information is not valid." });
  }

  if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ error: error.message });
  }

  console.error("Unhandled API error.", error);
  return response.status(500).json({ error: "An unexpected server error occurred." });
}
