const crypto = require('crypto');
const repository = require('../models/recipes.repository');

async function getAll({ q, cuisine, sort, order }) {
  let recipes = await repository.findAll();

  if (q) {
    const text = q.toLowerCase();
    recipes = recipes.filter((recipe) =>
      recipe.title.toLowerCase().includes(text) ||
      recipe.steps.some((step) => step.toLowerCase().includes(text))
    );
  }

  if (cuisine) {
    recipes = recipes.filter((recipe) => recipe.cuisine === cuisine);
  }

  if (sort === 'title') {
    recipes.sort((a, b) => a.title.localeCompare(b.title));
  }
  if (sort === 'cookTimeMin') {
    recipes.sort((a, b) => a.cookTimeMin - b.cookTimeMin);
  }
  if (sort && order === 'desc') {
    recipes.reverse();
  }

  return recipes;
}

function getById(id) {
  return repository.findById(id);
}

async function checkTitle(title, id) {
  const recipes = await repository.findAll();
  const same = recipes.find((recipe) =>
    recipe.title.toLowerCase() === title.toLowerCase() && recipe.id !== id
  );

  if (same) {
    const err = new Error('Recipe with this title already exists');
    err.name = 'Conflict';
    err.errors = { title: err.message };
    throw err;
  }
}

async function create(data) {
  await checkTitle(data.title);
  const now = new Date().toISOString();
  return repository.add({ id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now });
}

async function update(id, data) {
  await checkTitle(data.title, id);
  return repository.update(id, { ...data, updatedAt: new Date().toISOString() });
}

function remove(id) {
  return repository.remove(id);
}

module.exports = { getAll, getById, create, update, remove };
