const recipesService = require('../services/recipes.service');

async function loadItem(req, res, next) {
  const item = await recipesService.getById(req.params.id);

  if (!item) {
    const err = new Error('Recipe not found');
    err.name = 'NotFound';
    err.status = 404;
    next(err);
    return;
  }

  req.item = item;
  next();
}

module.exports = loadItem;
