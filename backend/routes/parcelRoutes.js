const express = require('express');
const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  advanceParcelStatus,
} = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Customer-only route: validate body and book a new parcel
router.post('/', authGuard, authorize('customer'), validateParcel, bookParcel);

// Customer-only route: list authenticated customer's own parcels
router.get('/my', authGuard, authorize('customer'), getMyParcels);

// Owner-only route: cancel a booked parcel
router.patch('/:id/cancel', authGuard, cancelParcel);

// Agent-only route: advance parcel status forward by one step
router.patch('/:id/status', authGuard, authorize('agent'), advanceParcelStatus);

module.exports = router;
