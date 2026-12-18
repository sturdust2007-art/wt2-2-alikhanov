function notFound(req, res, next) {
  const err = new Error('Page not found');
  err.name = 'NotFound';
  err.status = 404;
  next(err);
}

module.exports = notFound;
