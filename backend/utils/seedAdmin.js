const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Function to create initial admin user if it doesn't exist
const createInitialAdmin = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      
      const admin = await Admin.create({
        name: 'Admin User',
        email: process.env.ADMIN_EMAIL || 'admin@certificatesystem.com',
        password: hashedPassword
      });
      
      console.log('Initial admin user created successfully');
      console.log('Email:', process.env.ADMIN_EMAIL || 'admin@certificatesystem.com');
      console.log('Password:', process.env.ADMIN_PASSWORD || 'admin123');
    } else {
      console.log('Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating initial admin:', error.message);
  }
};

module.exports = { createInitialAdmin };