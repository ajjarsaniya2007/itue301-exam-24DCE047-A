const NodeCache = require('node-cache');

// Shared in-memory cache instance with a 60-second TTL for hub listings
const appCache = new NodeCache({ stdTTL: 60 });

const HUBS_CACHE_KEY = 'hubs:all';

module.exports = { appCache, HUBS_CACHE_KEY };
