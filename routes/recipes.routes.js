const express = require('express');
const controller = require('../controllers/recipes.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { recipeSchema, listSchema } = require('../lib/schemas');

const router = express.Router();

router.get('/', validate(listSchema, 'query'), controller.list);
router.get('/new', controller.prepareForm, controller.showForm);
router.post('/', controller.prepareForm, validate(recipeSchema), controller.create);
router.get('/:id', loadItem, controller.show);
router.get('/:id/edit', loadItem, controller.prepareForm, controller.showForm);
router.post('/:id', loadItem, controller.prepareForm, validate(recipeSchema), controller.update);
router.post('/:id/delete', loadItem, controller.remove);

module.exports = router;
