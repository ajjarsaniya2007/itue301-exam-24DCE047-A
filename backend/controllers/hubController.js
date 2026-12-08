const Hub = require('../models/Hub');
const { appCache, HUBS_CACHE_KEY } = require('../utils/cache');

// Lists all courier hubs, serving from node-cache when available
async function listHubs(req, res, next) {
  try {
    const cachedHubs = appCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    appCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      data: hubs,
    });
  } catch (err) {
    return next(err);
  }
}

// Toggles a hub's operational flag (agent only) and invalidates the hub cache
async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    appCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listHubs, toggleHubOperational };
