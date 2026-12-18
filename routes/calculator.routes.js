const express = require('express');
const controller = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const { calculatorSchema } = require('../lib/schemas');

const router = express.Router();

router.get('/', controller.prepareForm, validate(calculatorSchema, 'query'), controller.show);

module.exports = router;
