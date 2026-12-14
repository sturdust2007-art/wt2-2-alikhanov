const { factors } = require('./calculator');

function checkNumber(text, field, label, min, max, unit, errors, values) {
  if (text === undefined || text.trim() === '') {
    errors[field] = label + ' is required';
    return;
  }
  if (!/^\d+(\.\d+)?$/.test(text.trim())) {
    errors[field] = label + ' must be a number';
    return;
  }
  const number = Number(text);
  if (field === 'age' && !Number.isInteger(number)) {
    errors[field] = 'Age must be a whole number';
    return;
  }
  if (number < min || number > max) {
    errors[field] = label + ' must be between ' + min + ' and ' + max + ' ' + unit;
    return;
  }
  values[field] = number;
}

function validate(input) {
  const errors = {};
  const values = {};

  if (input.sex === 'male' || input.sex === 'female') {
    values.sex = input.sex;
  } else {
    errors.sex = 'Sex must be male or female';
  }

  checkNumber(input.age, 'age', 'Age', 15, 80, 'years', errors, values);
  checkNumber(input.weight, 'weight', 'Weight', 30, 300, 'kg', errors, values);
  checkNumber(input.height, 'height', 'Height', 100, 250, 'cm', errors, values);

  if (Object.keys(factors).includes(input.activity)) {
    values.activity = input.activity;
  } else {
    errors.activity = 'Choose an activity level';
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { validate };