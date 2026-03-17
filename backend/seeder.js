const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Models
const User = require('./models/User');
const Skill = require('./models/Skill');
const SkillPost = require('./models/SkillPost');
const ExchangeRequest = require('./models/ExchangeRequest');
const Resource = require('./models/Resource');

const generateAvatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=200`;

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is undefined. Check .env');
    }
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected!');

    console.log('Clearing old mock data (preserving old users but adding new mock users)');
    // We will clear ExchangeRequests, Resources, and SkillPosts to avoid clutter,
    // but we won't clear Users entirely to save the admin user. We'll just delete the mock users if they exist.
    
    const mockEmails = [
      'aarav@example.com',
      'priya@example.com',
      'rahul@example.com',
      'ananya@example.com',
      'vikram@example.com'
    ];

    await User.deleteMany({ email: { $in: mockEmails } });
    await ExchangeRequest.deleteMany();
    await Resource.deleteMany();
    await SkillPost.deleteMany();
    
    // Check or create skills
    const skillNames = [
      { name: 'React', category: 'Technology' },
      { name: 'Node.js', category: 'Technology' },
      { name: 'Figma', category: 'Arts & Design' },
      { name: 'Python', category: 'Technology' },
      { name: 'Digital Marketing', category: 'Business' },
      { name: 'Flutter', category: 'Technology' },
      { name: 'SEO', category: 'Business' },
      { name: 'UI Design', category: 'Arts & Design' },
    ];

    const mappedSkills = {};
    for (let s of skillNames) {
      let skill = await Skill.findOne({ name: s.name });
      if (!skill) {
        skill = await Skill.create(s);
      }
      mappedSkills[s.name] = skill._id;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create Indian Users
    const usersData = [
      {
        username: 'aarav_sharma',
        firstName: 'Aarav',
        lastName: 'Sharma',
        email: 'aarav@example.com',
        password: hashedPassword,
        profileDetails: {
          bio: 'Passionate frontend developer with 4 years of experience building scalable web apps.',
          location: 'Bengaluru, India',
          avatar: generateAvatar('Aarav Sharma')
        },
        skillsOffered: [mappedSkills['React'], mappedSkills['Node.js']],
        skillsWanted: [mappedSkills['Figma'], mappedSkills['UI Design']],
        points: 120,
        badges: ['Top Mentor', 'Quick Responder'],
        averageRating: 4.8,
        reviews: [
          { reviewer: null, rating: 5, comment: 'Aarav is an amazing React teacher!' },
          { reviewer: null, rating: 4, comment: 'Very patient and knowledgeable.' }
        ]
      },
      {
        username: 'priya_patel',
        firstName: 'Priya',
        lastName: 'Patel',
        email: 'priya@example.com',
        password: hashedPassword,
        profileDetails: {
          bio: 'UI/UX Designer who loves creating intuitive user experiences. Learning to code to build my own designs.',
          location: 'Mumbai, India',
          avatar: generateAvatar('Priya Patel')
        },
        skillsOffered: [mappedSkills['Figma'], mappedSkills['UI Design']],
        skillsWanted: [mappedSkills['React']],
        points: 95,
        badges: ['Creative Genius'],
        averageRating: 4.9,
        reviews: [
          { reviewer: null, rating: 5, comment: 'Priya helped me redesign my entire portfolio. It looks amazing now!' }
        ]
      },
      {
        username: 'rahul_desai',
        firstName: 'Rahul',
        lastName: 'Desai',
        email: 'rahul@example.com',
        password: hashedPassword,
        profileDetails: {
          bio: 'Data scientist and Python backend developer. I run a popular blog on Machine Learning.',
          location: 'Pune, India',
          avatar: generateAvatar('Rahul Desai')
        },
        skillsOffered: [mappedSkills['Python']],
        skillsWanted: [mappedSkills['SEO'], mappedSkills['Digital Marketing']],
        points: 210,
        badges: ['Python Master', 'Community Pillar', 'Top Mentor'],
        averageRating: 5.0,
        reviews: [
          { reviewer: null, rating: 5, comment: 'Rahul explained advanced Python concepts very simply.' }
        ]
      },
      {
        username: 'ananya_singh',
        firstName: 'Ananya',
        lastName: 'Singh',
        email: 'ananya@example.com',
        password: hashedPassword,
        profileDetails: {
          bio: 'Marketing specialist helping startups get their first 10,000 users. Looking to learn mobile app dev.',
          location: 'Delhi, India',
          avatar: generateAvatar('Ananya Singh')
        },
        skillsOffered: [mappedSkills['Digital Marketing'], mappedSkills['SEO']],
        skillsWanted: [mappedSkills['Flutter']],
        points: 45,
        badges: ['Growth Hacker'],
        averageRating: 4.5,
        reviews: []
      },
      {
        username: 'vikram_malhotra',
        firstName: 'Vikram',
        lastName: 'Malhotra',
        email: 'vikram@example.com',
        password: hashedPassword,
        profileDetails: {
          bio: 'Flutter developer building cross-platform apps. Happy to teach Dart and Flutter architecture.',
          location: 'Hyderabad, India',
          avatar: generateAvatar('Vikram Malhotra')
        },
        skillsOffered: [mappedSkills['Flutter']],
        skillsWanted: [mappedSkills['Node.js']],
        points: 150,
        badges: ['App Wizard', 'Verified'],
        isVerified: true,
        averageRating: 4.7,
        reviews: [
          { reviewer: null, rating: 5, comment: 'Great session on Flutter state management.' },
          { reviewer: null, rating: 4, comment: 'Knows his stuff but talks a bit fast.' }
        ]
      }
    ];

    const users = await User.insertMany(usersData);
    const aarav = users[0];
    const priya = users[1];
    const rahul = users[2];
    const ananya = users[3];
    const vikram = users[4];

    // Fix reviewer IDs
    aarav.reviews[0].reviewer = priya._id;
    aarav.reviews[1].reviewer = ananya._id;
    await aarav.save();
    
    priya.reviews[0].reviewer = aarav._id;
    await priya.save();

    rahul.reviews[0].reviewer = vikram._id;
    await rahul.save();

    vikram.reviews[0].reviewer = ananya._id;
    vikram.reviews[1].reviewer = rahul._id;
    await vikram.save();


    // Create Skill Posts
    console.log('Creating skill posts...');
    const skillPosts = await SkillPost.insertMany([
      { author: aarav._id, skill: mappedSkills['React'], description: 'I will teach you React from scratch. We will build 3 projects together.', category: 'Technology', skillLevel: 'Expert', availability: 'Weekends' },
      { author: priya._id, skill: mappedSkills['Figma'], description: 'Let me show you how to master Figma auto-layout and component variants.', category: 'Arts & Design', skillLevel: 'Expert', availability: 'Evenings' },
      { author: rahul._id, skill: mappedSkills['Python'], description: 'Advanced Python concepts, OOP, and decorators explained simply.', category: 'Technology', skillLevel: 'Expert', availability: 'Flexible' },
      { author: ananya._id, skill: mappedSkills['SEO'], description: 'I can review your website and provide a solid SEO strategy.', category: 'Business', skillLevel: 'Intermediate', availability: 'Weekdays' },
      { author: vikram._id, skill: mappedSkills['Flutter'], description: 'Learn to build an iOS and Android app from a single codebase.', category: 'Technology', skillLevel: 'Expert', availability: 'Weekends' },
    ]);

    // Create Exchange Requests (The user requested 5 examples like pending, approved)
    console.log('Creating exchange requests...');
    
    // We also want some requests for the CURRENT logged in user if possible.
    // Since we don't know the exact ID of the user testing this, we will cross-connect the mock users.
    // If the person logs in as any of these or another account, they will see them in Discover.
    
    await ExchangeRequest.insertMany([
      // Pending
      { sender: priya._id, receiver: aarav._id, offeredSkill: mappedSkills['Figma'], requestedSkill: mappedSkills['React'], status: 'Pending' },
      { sender: ananya._id, receiver: rahul._id, offeredSkill: mappedSkills['SEO'], requestedSkill: mappedSkills['Python'], status: 'Pending' },
      { sender: vikram._id, receiver: aarav._id, offeredSkill: mappedSkills['Flutter'], requestedSkill: mappedSkills['Node.js'], status: 'Pending' },
      
      // Accepted
      { sender: aarav._id, receiver: rahul._id, offeredSkill: mappedSkills['Node.js'], requestedSkill: mappedSkills['Python'], status: 'Accepted' },
      { sender: priya._id, receiver: ananya._id, offeredSkill: mappedSkills['UI Design'], requestedSkill: mappedSkills['Digital Marketing'], status: 'Accepted' },
      
      // Completed
      { sender: aarav._id, receiver: vikram._id, offeredSkill: mappedSkills['React'], requestedSkill: mappedSkills['Flutter'], status: 'Completed' }
    ]);

    // Create Learning Resources (PDFs)
    console.log('Creating resources...');
    await Resource.insertMany([
      { title: 'React Performance Guide', description: 'A comprehensive cheatsheet on React.memo, useMemo, and useCallback.', category: 'Technology', uploader: aarav._id, fileUrl: '/uploads/dummy_react.pdf', fileType: 'application/pdf', size: 1024500 },
      { title: 'Figma Auto-Layout Mastery', description: 'Quick tips and tricks to design faster in Figma.', category: 'Arts & Design', uploader: priya._id, fileUrl: '/uploads/dummy_figma.pdf', fileType: 'application/pdf', size: 2048500 },
      { title: 'Python Data Structures', description: 'Notes from my ML course focusing on lists, dicts, and sets.', category: 'Technology', uploader: rahul._id, fileUrl: '/uploads/dummy_python.pdf', fileType: 'application/pdf', size: 3024500 },
      { title: 'SEO 2026 Trends', description: 'What you need to know about search engine optimization this year.', category: 'Business', uploader: ananya._id, fileUrl: '/uploads/dummy_seo.pdf', fileType: 'application/pdf', size: 5048500 },
    ]);

    console.log('Database seeded successfully with Indian mock profiles!');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    require('fs').writeFileSync('seeder_err.json', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    process.exit(1);
  }
};

seedData();
