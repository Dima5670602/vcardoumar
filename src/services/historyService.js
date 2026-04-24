const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/history.json');

function ensureDataFile() {
  if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ cards: [] }, null, 2));
  }
}

function loadData() {
  ensureDataFile();
  const content = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(content);
  } catch {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ cards: [] }, null, 2));
    return { cards: [] };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function addCard(card) {
  const data = loadData();
  data.cards.push(card);
  saveData(data);
}

function getCard(id) {
  const data = loadData();
  return data.cards.find(card => card.id === id);
}

function getAllCards() {
  const data = loadData();
  return data.cards;
}

function updateCard(id, updates) {
  const data = loadData();
  const index = data.cards.findIndex(card => card.id === id);
  if (index !== -1) {
    data.cards[index] = { ...data.cards[index], ...updates };
    saveData(data);
    return data.cards[index];
  }
  return null;
}

function deleteCard(id) {
  const data = loadData();
  const index = data.cards.findIndex(card => card.id === id);
  if (index !== -1) {
    data.cards.splice(index, 1);
    saveData(data);
    return true;
  }
  return false;
}

ensureDataFile();

module.exports = {
  addCard,
  getCard,
  getAllCards,
  updateCard,
  deleteCard
};