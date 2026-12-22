// Wraps async route handlers to catch errors and pass to error middleware
// Eliminates try/catch boilerplate in controllers
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
