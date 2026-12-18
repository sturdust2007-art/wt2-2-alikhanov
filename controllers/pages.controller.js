const { cuisines } = require('../lib/schemas');

function home(req, res) {
  res.render('home', { title: 'Meal Planner', cuisines: cuisines });
}

function about(req, res) {
  res.render('about', { title: 'About' });
}

module.exports = { home, about };
