require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');

const documentRoutes = require('./routes/documentRoutes');
const socketHandler = require('./socket');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/documents', documentRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const server = http.createServer(app);

// Setup socket.io
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*', // for dev; tighten in prod
    methods: ['GET', 'POST']
  }
});

socketHandler(io);

// Connect to MongoDB then start server
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB connected');
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((err) => {
  console.error('MongoDB connection error', err);
});
