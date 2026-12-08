const parcelEvents = require('../events/parcelEvents');

// Helper delay function to simulate an asynchronous SMS gateway call
function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Handles 'parcel-booked' events without blocking the HTTP response
async function handleParcelBooked(payload) {
  try {
    const startStamp = new Date().toISOString();
    console.log(
      `[NOTIFY] start ${startStamp} | Sending SMS for ${payload.trackingId} (${payload.destinationCity}) to ${payload.email}`
    );

    await waitMs(2000);

    const doneStamp = new Date().toISOString();
    console.log(
      `[NOTIFY] done  ${doneStamp} | SMS delivered for ${payload.trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
}

// Register the listener once when this module is required in server.js
parcelEvents.on('parcel-booked', handleParcelBooked);

module.exports = { handleParcelBooked };
