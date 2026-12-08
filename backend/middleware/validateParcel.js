const ALLOWED_SERVICES = ['standard', 'express'];

// Validates parcel booking request body before touching the database
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || originHubId.trim() === '') {
    errors.push('Origin hub ID is required');
  }

  if (
    !destinationCity ||
    typeof destinationCity !== 'string' ||
    destinationCity.trim() === ''
  ) {
    errors.push('Destination city is required');
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    errors.push('Weight must be a valid number');
  } else if (weightKg < 0.1 || weightKg > 30) {
    errors.push('Weight must be between 0.1 kg and 30 kg');
  }

  if (serviceType !== undefined && !ALLOWED_SERVICES.includes(serviceType)) {
    errors.push('Service type must be either standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
      errors,
    });
  }

  return next();
}

module.exports = validateParcel;
