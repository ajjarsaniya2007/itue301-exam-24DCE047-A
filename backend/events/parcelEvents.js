const EventEmitter = require('events');

// Custom EventEmitter class for parcel lifecycle domain events
class ParcelEventBus extends EventEmitter {}

// Export one shared event emitter instance across the backend
const parcelEvents = new ParcelEventBus();

module.exports = parcelEvents;
