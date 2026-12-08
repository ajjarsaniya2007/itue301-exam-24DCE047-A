// Node script to measure 3 cache MISS and 3 cache HIT response times for GET /api/v1/hubs
// Usage:
// 1. Start the backend server (`npm start` in /backend)
// 2. Log in as the demo agent to get a JWT, or pass AGENT_EMAIL / AGENT_PASSWORD
// 3. Run: node utils/measureCache.js

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';
const AGENT_EMAIL = process.env.AGENT_EMAIL || 'agent@swiftparcel.in';
const AGENT_PASSWORD = process.env.AGENT_PASSWORD || 'Password@123';

async function getAgentToken() {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: AGENT_EMAIL, password: AGENT_PASSWORD }),
  });
  const data = await res.json();
  if (!res.ok || !data?.data?.token) {
    throw new Error('Failed to authenticate agent for cache invalidation');
  }
  return data.data.token;
}

async function timedGetHubs() {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}/hubs`);
  await res.json();
  const elapsedMs = Number((performance.now() - start).toFixed(2));
  const xCache = res.headers.get('x-cache') || 'NONE';
  return { elapsedMs, xCache };
}

async function invalidateHubCache(token, hubId) {
  // Toggle twice to invalidate cache while restoring original hub state
  await fetch(`${BASE_URL}/hubs/${hubId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  await fetch(`${BASE_URL}/hubs/${hubId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
}

async function main() {
  const token = await getAgentToken();

  // Fetch once to know a valid hub ID
  const initRes = await fetch(`${BASE_URL}/hubs`);
  const initJson = await initRes.json();
  const firstHubId = initJson.data[0]._id;

  const missTimes = [];
  const hitTimes = [];

  for (let i = 1; i <= 3; i += 1) {
    await invalidateHubCache(token, firstHubId);
    const missResult = await timedGetHubs();
    missTimes.push(missResult.elapsedMs);
    console.log(`Run ${i} (${missResult.xCache}): ${missResult.elapsedMs} ms`);
  }

  for (let i = 1; i <= 3; i += 1) {
    const hitResult = await timedGetHubs();
    hitTimes.push(hitResult.elapsedMs);
    console.log(`Run ${i} (${hitResult.xCache}): ${hitResult.elapsedMs} ms`);
  }

  const avgMiss = (missTimes.reduce((a, b) => a + b, 0) / missTimes.length).toFixed(2);
  const avgHit = (hitTimes.reduce((a, b) => a + b, 0) / hitTimes.length).toFixed(2);

  console.log('\n--- Summary ---');
  console.log(`MISS times (ms): ${missTimes.join(', ')} | Avg: ${avgMiss} ms`);
  console.log(`HIT  times (ms): ${hitTimes.join(', ')} | Avg: ${avgHit} ms`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
