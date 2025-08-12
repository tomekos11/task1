const express = require('express');
const fs = require('fs');
const path = require('path');
const myCache = require('../cache');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// GET /api/stats
router.get('/', (req, res, next) => {
  const cachedStats = myCache.get('stats');
  if (cachedStats) {
    return res.json(cachedStats);
  }

  fs.readFile(DATA_PATH, (err, raw) => {
    if (err) return next(err);

    const items = JSON.parse(raw);
    const stats = {
      total: items.length,
      averagePrice:
        items.reduce((acc, cur) => acc + cur.price, 0) / items.length
    };

    myCache.set('stats', stats);

    res.json({ ...stats, cached: false });
  });
});

module.exports = router;