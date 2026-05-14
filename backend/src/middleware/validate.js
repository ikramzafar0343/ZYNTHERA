const sendResponse = require('../utils/response');

const validate = ({ body, query, params }) => {
  return (req, res, next) => {
    try {
      if (body) {
        const parsed = body.safeParse(req.body);
        if (!parsed.success) {
          const errors = parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
          return sendResponse(res, 400, false, 'Invalid request body', { errors });
        }
        req.body = parsed.data;
      }

      if (query) {
        const parsed = query.safeParse(req.query);
        if (!parsed.success) {
          const errors = parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
          return sendResponse(res, 400, false, 'Invalid query params', { errors });
        }
        req.query = { ...req.query, ...parsed.data };
      }

      if (params) {
        const parsed = params.safeParse(req.params);
        if (!parsed.success) {
          const errors = parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
          return sendResponse(res, 400, false, 'Invalid route params', { errors });
        }
        req.params = { ...req.params, ...parsed.data };
      }

      return next();
    } catch (err) {
      return sendResponse(res, 400, false, err.message || 'Validation error');
    }
  };
};

module.exports = validate;
