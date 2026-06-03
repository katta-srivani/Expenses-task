import { HttpError } from "../utils/httpError.js";

export function validate(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.issues.reduce((acc, issue) => {
        const path = issue.path.filter(Boolean);
        const field = path[path.length - 1] || "request";
        acc[field] = [...(acc[field] || []), issue.message];
        return acc;
      }, {});

      next(new HttpError(400, "Validation failed", { fieldErrors }));
      return;
    }

    req.body = parsed.data.body ?? req.body;
    req.params = parsed.data.params ?? req.params;
    req.query = parsed.data.query ?? req.query;
    next();
  };
}
