function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  let status = err.status || 500;
  let name = err.name;
  let message = err.message;

  if (name === 'Conflict') {
    status = 409;
  }
  if (status >= 500) {
    console.error(err.stack);
    name = 'ServerError';
    message = 'Something went wrong on the server';
  }

  res.status(status);

  if (req.originalUrl.startsWith('/api/')) {
    res.json({ error: name, message: message, details: err.errors });
    return;
  }

  if (res.locals.form && err.errors) {
    res.render(res.locals.form, { errors: err.errors });
    return;
  }

  res.render('error', { title: 'Error', status: status, message: message, errors: err.errors || {} });
}

module.exports = errorHandler;
