import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, _res, next) {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

// Every error leaves the API in the same shape: { error: { code, message, details? } }.
// Unknown errors are logged and hidden behind a generic message so internals never leak.
export function errorHandler(err, req, res, _next) {
  let appError = err;

  if (err instanceof ZodError) {
    appError = AppError.badRequest('Invalid request', err.issues.map(formatIssue));
  } else if (err instanceof mongoose.Error.CastError) {
    appError = AppError.badRequest(`Invalid value for ${err.path}`);
  } else if (err?.code === 11000) {
    appError = AppError.conflict('This item already exists');
  } else if (err?.type === 'entity.parse.failed') {
    appError = AppError.badRequest('Request body is not valid JSON');
  } else if (!(err instanceof AppError)) {
    req.log?.error({ err }, 'Unhandled error');
    appError = new AppError(500, 'INTERNAL_ERROR', 'Something went wrong on our side');
  }

  res.status(appError.status).json({
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details ? { details: appError.details } : {}),
    },
  });
}

function formatIssue(issue) {
  return { path: issue.path.join('.'), message: issue.message };
}
