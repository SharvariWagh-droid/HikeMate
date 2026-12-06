// Validates the request with zod schemas and stores the parsed (typed, defaulted) values in
// req.validated. Express 5 makes req.query read-only, so controllers read from req.validated.
// A ZodError goes to the central error handler, which answers 400 with the details.
export function validate({ params, query, body } = {}) {
  return (req, _res, next) => {
    req.validated = {
      params: params ? params.parse(req.params) : req.params,
      query: query ? query.parse(req.query) : {},
      body: body ? body.parse(req.body ?? {}) : req.body,
    };
    next();
  };
}
