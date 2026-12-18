const recipesService = require('../services/recipes.service');
const { cuisines, difficulties } = require('../lib/schemas');

const messages = new Map([
  ['created', 'Recipe created'],
  ['updated', 'Recipe updated'],
  ['deleted', 'Recipe deleted']
]);

function isApi(req) {
  return req.originalUrl.startsWith('/api/');
}

async function list(req, res) {
  const recipes = await recipesService.getAll(req.values);

  if (isApi(req)) {
    res.json(recipes);
    return;
  }
  res.render('recipes/list', {
    title: 'Recipes',
    recipes: recipes,
    filters: req.values,
    cuisines: cuisines,
    message: messages.get(req.query.msg)
  });
}

function show(req, res) {
  if (isApi(req)) {
    res.json(req.item);
    return;
  }
  res.render('recipes/show', {
    title: req.item.title,
    recipe: req.item,
    message: messages.get(req.query.msg)
  });
}

function prepareForm(req, res, next) {
  const item = req.item;

  res.locals.form = 'recipes/form';
  res.locals.cuisines = cuisines;
  res.locals.difficulties = difficulties;
  res.locals.title = item ? 'Edit recipe' : 'New recipe';
  res.locals.action = item ? `/recipes/${item.id}` : '/recipes';

  if (req.method === 'POST') {
    res.locals.values = req.body || {};
  } else if (item) {
    res.locals.values = { ...item, steps: item.steps.join('\n') };
  } else {
    res.locals.values = {};
  }
  next();
}

function showForm(req, res) {
  res.render('recipes/form', { errors: {} });
}

async function create(req, res) {
  const recipe = await recipesService.create(req.values);
  res.redirect(303, `/recipes/${recipe.id}?msg=created`);
}

async function update(req, res) {
  await recipesService.update(req.item.id, req.values);
  res.redirect(303, `/recipes/${req.item.id}?msg=updated`);
}

async function remove(req, res) {
  await recipesService.remove(req.item.id);
  res.redirect(303, '/recipes?msg=deleted');
}

module.exports = { list, show, prepareForm, showForm, create, update, remove };
