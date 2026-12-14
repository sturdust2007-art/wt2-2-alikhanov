const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const file = path.join(__dirname, '..', 'data', 'history.json');
let queue = Promise.resolve();

async function readHistory() {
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

async function writeHistory(list) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(list, null, 2));
}

async function init() {
  try {
    await fs.access(file);
  } catch {
    await writeHistory([]);
  }
}

function addRecord(input, result) {
  const task = queue.then(async () => {
    const list = await readHistory();
    const record = {
      id: crypto.randomUUID(),
      input: input,
      result: result,
      createdAt: new Date().toISOString()
    };
    list.push(record);
    await writeHistory(list);
    return record;
  });
  queue = task.catch(() => {});
  return task;
}

async function getLast(limit) {
  await queue;
  const list = await readHistory();
  return list.reverse().slice(0, limit);
}

function clearHistory() {
  const task = queue.then(() => writeHistory([]));
  queue = task.catch(() => {});
  return task;
}

module.exports = { init, addRecord, getLast, clearHistory };