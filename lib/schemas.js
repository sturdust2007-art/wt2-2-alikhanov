const { factors } = require('./calculator');

const cuisines = ['kazakh', 'italian', 'asian', 'american', 'french', 'other'];
const difficulties = ['easy', 'medium', 'hard'];

const recipeSchema = {
  title: { label: 'Title', type: 'string', required: true, min: 3, max: 120 },
  cuisine: { label: 'Cuisine', type: 'enum', required: true, values: cuisines },
  cookTimeMin: { label: 'Cook time', type: 'integer', required: true, min: 1, max: 600 },
  servings: { label: 'Servings', type: 'integer', required: true, min: 1, max: 50 },
  difficulty: { label: 'Difficulty', type: 'enum', required: true, values: difficulties },
  steps: { label: 'At least one step', type: 'list', required: true }
};

const listSchema = {
  q: { label: 'Search', type: 'string', max: 100 },
  cuisine: { label: 'Cuisine', type: 'enum', values: cuisines },
  sort: { label: 'Sort', type: 'enum', values: ['title', 'cookTimeMin'] },
  order: { label: 'Order', type: 'enum', values: ['asc', 'desc'] }
};

const calculatorSchema = {
  gender: { label: 'Gender', type: 'enum', required: true, values: ['male', 'female'] },
  age: { label: 'Age', type: 'integer', required: true, min: 15, max: 80 },
  weight: { label: 'Weight', type: 'number', required: true, min: 30, max: 300 },
  height: { label: 'Height', type: 'number', required: true, min: 100, max: 250 },
  activity: { label: 'Activity level', type: 'enum', required: true, values: Object.keys(factors) }
};

module.exports = { cuisines, difficulties, recipeSchema, listSchema, calculatorSchema };
