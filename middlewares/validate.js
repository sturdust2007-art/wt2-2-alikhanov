function checkNumber(rule, text) {
  if (rule.type === 'integer' && !/^-?\d+$/.test(text)) {
    return { error: `${rule.label} must be a whole number` };
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return { error: `${rule.label} must be a number` };
  }

  const value = Number(text);
  if (value < rule.min) {
    return { error: `${rule.label} must be at least ${rule.min}` };
  }
  if (value > rule.max) {
    return { error: `${rule.label} must be at most ${rule.max}` };
  }
  return { value };
}

function checkString(rule, text) {
  if (text.length < rule.min) {
    return { error: `${rule.label} must be at least ${rule.min} characters` };
  }
  if (text.length > rule.max) {
    return { error: `${rule.label} must be at most ${rule.max} characters` };
  }
  return { value: text };
}

function checkDate(rule, text) {
  if (Number.isNaN(Date.parse(text))) {
    return { error: `${rule.label} must be a date` };
  }
  return { value: text };
}

function checkEnum(rule, text) {
  if (!rule.values.includes(text)) {
    return { error: `${rule.label} must be one of: ${rule.values.join(', ')}` };
  }
  return { value: text };
}

function checkList(rule, text) {
  const value = text.split('\n').map((line) => line.trim()).filter((line) => line !== '');
  return { value };
}

const checks = {
  string: checkString,
  number: checkNumber,
  integer: checkNumber,
  date: checkDate,
  enum: checkEnum,
  list: checkList
};

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const input = req[source] || {};
    const values = {};
    const errors = {};

    for (const field of Object.keys(schema)) {
      const rule = schema[field];
      const text = input[field] === undefined ? '' : String(input[field]).trim();

      if (text === '') {
        if (rule.required) {
          errors[field] = `${rule.label} is required`;
        }
        continue;
      }

      const result = checks[rule.type](rule, text);
      if (result.error) {
        errors[field] = result.error;
      } else {
        values[field] = result.value;
      }
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Some fields are not valid');
      err.name = 'ValidationError';
      err.status = 400;
      err.errors = errors;
      next(err);
      return;
    }

    req.values = values;
    next();
  };
}

module.exports = validate;
