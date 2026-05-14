const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Mood = require('./src/models/Mood');
const Resource = require('./src/models/Resource');
const Quote = require('./src/models/Quote');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Mood.deleteMany();
    await Resource.deleteMany();
    await Quote.deleteMany();

    // Create Admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@zynthera.ai',
      password: 'Admin@123',
      role: 'SUPER_ADMIN',
      isVerified: true
    });

    // Create Test User
    const user = await User.create({
      name: 'Test User',
      email: 'test@test.com',
      password: 'Test@123',
      role: 'USER',
      isVerified: true
    });

    // Create Sample Resources
    await Resource.create([
      {
        title: 'Morning Meditation',
        description: 'A calming 10-minute guide to start your day.',
        category: 'Meditation',
        type: 'Video',
        duration: '10 min',
        image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800',
        content: 'This is a guided meditation content...',
        status: 'Published'
      },
      {
        title: 'Deep Sleep Guide',
        description: 'Techniques for a better night rest.',
        category: 'Sleep',
        type: 'Article',
        duration: '5 min',
        image: 'https://images.unsplash.com/photo-1511295742364-9119143661c1?w=800',
        content: 'Article content about deep sleep...',
        status: 'Published'
      }
    ]);

    // Create Sample Quotes
    await Quote.create([
      {
        text: "The secret of health for both mind and body is not to mourn for the past, but to live in the present.",
        author: "Buddha",
        category: "MINDFULNESS"
      },
      {
        text: "Mental health is not a destination, but a process. It's about how you drive, not where you're going.",
        author: "Noam Shpancer",
        category: "WELLNESS"
      },
      {
        text: "You don't have to control your thoughts; you just have to stop letting them control you.",
        author: "Dan Millman",
        category: "MINDFULNESS"
      },
      {
        text: "Believe in yourself and all that you are. Know that there is something inside you that is greater than any obstacle.",
        author: "Christian D. Larson",
        category: "MOTIVATIONAL"
      }
    ]);

    console.log('Data Seeded Successfully!');
    console.log('Admin: admin@zynthera.ai / Admin@123');
    console.log('User: test@test.com / Test@123');
    
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
