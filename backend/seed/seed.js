require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDatabase = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { calculateShippingCharge } = require('../utils/parcelHelpers');

// Populates MongoDB with sample hubs, a demo customer, an agent account, and sample parcels
async function seedDatabase() {
  try {
    await connectDatabase();

    await Promise.all([
      Parcel.deleteMany({}),
      Hub.deleteMany({}),
      Customer.deleteMany({}),
    ]);

    const hubs = await Hub.insertMany([
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380009',
        isOperational: true,
      },
      {
        name: 'Mumbai Andheri Hub',
        city: 'Mumbai',
        pincode: '400053',
        isOperational: true,
      },
      {
        name: 'Surat Ring Road Hub',
        city: 'Surat',
        pincode: '395002',
        isOperational: false,
      },
    ]);

    const demoPassword = 'Password@123';
    const hashedPassword = await bcrypt.hash(demoPassword, 10);

    const demoCustomer = await Customer.create({
      name: 'Aarav Patel',
      email: 'customer@swiftparcel.in',
      password: hashedPassword,
      phone: '9876543210',
      role: 'customer',
    });

    const demoAgent = await Customer.create({
      name: 'Meera Shah',
      email: 'agent@swiftparcel.in',
      password: hashedPassword,
      phone: '9825012345',
      role: 'agent',
    });

    await Parcel.insertMany([
      {
        trackingId: 'SP1765000001001',
        customerId: demoCustomer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Pune',
        weightKg: 2,
        serviceType: 'express',
        charge: calculateShippingCharge(2, 'express'),
        status: 'booked',
      },
      {
        trackingId: 'SP1765000001002',
        customerId: demoCustomer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Bengaluru',
        weightKg: 3.5,
        serviceType: 'standard',
        charge: calculateShippingCharge(3.5, 'standard'),
        status: 'in-transit',
      },
      {
        trackingId: 'SP1765000001003',
        customerId: demoCustomer._id,
        originHubId: hubs[0]._id,
        destinationCity: 'Jaipur',
        weightKg: 1.5,
        serviceType: 'express',
        charge: calculateShippingCharge(1.5, 'express'),
        status: 'out-for-delivery',
      },
      {
        trackingId: 'SP1765000001004',
        customerId: demoCustomer._id,
        originHubId: hubs[1]._id,
        destinationCity: 'Delhi',
        weightKg: 5,
        serviceType: 'standard',
        charge: calculateShippingCharge(5, 'standard'),
        status: 'delivered',
      },
    ]);

    console.log('\n[SEED] Database seeded successfully!');
    console.log('-------------------------------------------');
    console.log('Demo Customer Login:');
    console.log(`  Email:    ${demoCustomer.email}`);
    console.log(`  Password: ${demoPassword}`);
    console.log(`  Role:     ${demoCustomer.role}`);
    console.log('Demo Agent Login:');
    console.log(`  Email:    ${demoAgent.email}`);
    console.log(`  Password: ${demoPassword}`);
    console.log(`  Role:     ${demoAgent.role}`);
    console.log('-------------------------------------------\n');
  } catch (err) {
    console.error('[SEED] Error seeding database:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
