const express = require('express');
const recipesController = require('../controllers/recipes.controller');
const calculatorController = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const loadItem = require('../middlewares/load-item');
const { listSchema, calculatorSchema } = require('../lib/schemas');

const router = express.Router();

router.get('/recipes', validate(listSchema, 'query'), recipesController.list);
router.get('/recipes/:id', loadItem, recipesController.show);
router.get('/calculate', validate(calculatorSchema, 'query'), calculatorController.showJson);

module.exports = router;
