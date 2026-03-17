const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// Load env vars
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

app.set('socketio', io);

// Middleware
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/skills', require('./routes/skillRoutes'));
app.use('/api/skillposts', require('./routes/skillPostRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
app.use('/api/leaderboard', require('./routes/gamificationRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));
app.use('/api/roadmaps', require('./routes/roadmapRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));


const { exec } = require('child_process');
app.get('/', (req, res) => {
    res.send('Community Skill Barter API is running');
});

// Admin Demo Data Seeder Endpoint
app.get('/api/admin/seed', (req, res) => {
    exec('node seed_demo_data.js', { cwd: __dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error('Seeding error:', stderr);
            return res.status(500).json({ message: 'Error seeding data. Please check terminal logs.', error: stderr });
        }
        res.json({ message: 'Demo data seeded successfully!', output: stdout });
    });
});

// Socket.io for Real-time chat
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('send_message', (data) => {
    // emit to specific user's room
    io.to(data.receiver).emit('receive_message', data);
    // emit to sender's other connected tabs
    io.to(data.sender).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
