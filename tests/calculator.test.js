const test = require('node:test');
const assert = require('node:assert');
const { calculate } = require('../lib/calculator');

test('male, moderate activity', () => {
  const r = calculate({ gender: 'male', age: 25, weight: 70, height: 175, activity: 'moderate' });
  assert.strictEqual(r.bmr, 1674);
  assert.strictEqual(r.dailyNeed, 2594);
});

test('female, sedentary', () => {
  const r = calculate({ gender: 'female', age: 30, weight: 60, height: 165, activity: 'sedentary' });
  assert.strictEqual(r.bmr, 1320);
  assert.strictEqual(r.dailyNeed, 1584);
});

test('lose, keep and gain targets', () => {
  const r = calculate({ gender: 'male', age: 25, weight: 70, height: 175, activity: 'moderate' });
  assert.strictEqual(r.lose, 2205);
  assert.strictEqual(r.keep, 2594);
  assert.strictEqual(r.gain, 2854);
});

test('all activity levels', () => {
  const data = { gender: 'female', age: 20, weight: 50, height: 160 };
  assert.strictEqual(calculate({ ...data, activity: 'sedentary' }).dailyNeed, 1487);
  assert.strictEqual(calculate({ ...data, activity: 'light' }).dailyNeed, 1704);
  assert.strictEqual(calculate({ ...data, activity: 'moderate' }).dailyNeed, 1920);
  assert.strictEqual(calculate({ ...data, activity: 'active' }).dailyNeed, 2137);
  assert.strictEqual(calculate({ ...data, activity: 'very_active' }).dailyNeed, 2354);
});

test('minimum values', () => {
  const r = calculate({ gender: 'female', age: 15, weight: 30, height: 100, activity: 'sedentary' });
  assert.strictEqual(r.bmr, 689);
  assert.strictEqual(r.dailyNeed, 827);
  assert.strictEqual(r.lose, 703);
  assert.strictEqual(r.gain, 909);
});

test('maximum values', () => {
  const r = calculate({ gender: 'male', age: 80, weight: 300, height: 250, activity: 'very_active' });
  assert.strictEqual(r.bmr, 4168);
  assert.strictEqual(r.dailyNeed, 7918);
});
