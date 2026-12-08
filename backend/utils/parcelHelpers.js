// Computes shipping charge in rupees using weight and service type
function calculateShippingCharge(weightKg, serviceType = 'standard') {
  const baseCharge = 50 + 20 * Number(weightKg);
  const adjustedCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(adjustedCharge);
}

// Generates a unique tracking ID prefixed with "SP"
function generateTrackingId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
}

module.exports = { calculateShippingCharge, generateTrackingId };
