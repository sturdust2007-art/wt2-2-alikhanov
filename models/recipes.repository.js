const fs = require('fs/promises');
const path = require('path');

const file = path.join(__dirname, '..', 'data', 'recipes.json');
let queue = Promise.resolve();

async function readFile() {
  try {
    const text = await fs.readFile(file, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

function change(action) {
  const task = queue.then(async () => {
    const recipes = await readFile();
    const result = action(recipes);
    await fs.writeFile(file, JSON.stringify(recipes, null, 2));
    return result;
  });
  queue = task.catch(() => {});
  return task;
}

async function findAll() {
  await queue;
  return readFile();
}

async function findById(id) {
  const recipes = await findAll();
  return recipes.find((recipe) => recipe.id === id);
}

function add(recipe) {
  return change((recipes) => {
    recipes.push(recipe);
    return recipe;
  });
}

function update(id, data) {
  return change((recipes) => {
    const recipe = recipes.find((item) => item.id === id);
    if (recipe) {
      Object.assign(recipe, data);
    }
    return recipe;
  });
}

function remove(id) {
  return change((recipes) => {
    const index = recipes.findIndex((recipe) => recipe.id === id);
    if (index !== -1) {
      recipes.splice(index, 1);
    }
  });
}

module.exports = { findAll, findById, add, update, remove };
