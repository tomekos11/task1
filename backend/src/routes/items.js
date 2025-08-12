const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const {validateFilterQuery, validateItem} = require('../validators/items');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');


async function readData() {
  const raw = await fs.readFile(DATA_PATH, {
    encoding: 'utf8'
  });
  return JSON.parse(raw);
}

// GET /api/items
router.get('/', validateFilterQuery, async (req, res, next) => {
  try {
    const data = await readData();
    const { perPage, q, page } = req.query;

    let results = data;

    if (q) {
      const search = q.toLowerCase();
      results = results.filter(item =>
        item.name.toLowerCase().includes(search)
      );
    }

    const total = results.length;

    const startIndex = (page - 1) * perPage;
    const endIndex   = startIndex + perPage;
    results = results.slice(startIndex, endIndex);

    res.json({
      pagination: {
        total,
        startIndex,
        endIndex,
      },
      items: results,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find(i => i.id === parseInt(req.params.id));

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', validateItem, async (req, res, next) => {
  try {
    const { name, category, price } = req.body;

    const data = await readData();

    console.log(data);

    let id = 1;
    if (data.length > 0) {
      const lastId = data[data.length - 1].id;
      id = lastId + 1;
    }

    const item = { id, name, category, price };

    data.push(item);

    await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;