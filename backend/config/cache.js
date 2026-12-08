const NodeCache = require("node-cache");

// Shared in-memory cache with default TTL of 60 seconds
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = cache;
