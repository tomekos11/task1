const NodeCache = require('node-cache');

const myCache = new NodeCache({ stdTTL: 10, checkperiod: 15 });

module.exports = myCache;