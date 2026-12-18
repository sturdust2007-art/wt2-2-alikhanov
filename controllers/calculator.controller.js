const { calculate } = require('../lib/calculator');

function prepareForm(req, res, next) {
  res.locals.form = 'calculator';
  res.locals.title = 'Calorie calculator';
  res.locals.values = req.query;
  res.locals.result = null;

  if (Object.keys(req.query).length === 0) {
    res.render('calculator', { errors: {} });
    return;
  }
  next();
}

function show(req, res) {
  res.render('calculator', { errors: {}, result: calculate(req.values) });
}

function showJson(req, res) {
  res.json({ input: req.values, result: calculate(req.values) });
}

module.exports = { prepareForm, show, showJson };
