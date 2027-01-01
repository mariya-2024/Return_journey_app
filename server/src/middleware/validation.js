export function validateBody(schema) {
  return (request, response, next) => {
    const activeSchema = typeof schema === "function" ? schema(request) : schema;
    const result = activeSchema.safeParse(request.body);

    if (!result.success) {
      return response.status(400).json({
        error: "Please check the submitted information.",
        details: result.error.issues.map(({ path, message }) => ({
          field: path.join("."),
          message,
        })),
      });
    }

    request.validatedBody = result.data;
    return next();
  };
}
