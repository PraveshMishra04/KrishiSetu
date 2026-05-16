// Load environment variables first
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const User = require('./models/User'); // Import User model for authentication

// Initialize Express App
const app = express();

// === MIDDLEWARES ===
// CORS Configuration: Allow frontend (React/Vite) to connect and exchange cookies
app.use(cors({
    origin: 'http://localhost:5173', // Frontend URL
    credentials: true, // 🔥 Essential for allowing cookies to be saved and sent
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parsers: To parse incoming JSON and URL-encoded form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Configuration: Required for maintaining user login state
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, // Set to false because we are on HTTP (localhost)
        sameSite: 'lax', // 🔥 Allows the browser to save the session cookie
        maxAge: 1000 * 60 * 60 * 24 * 7 // 1 week
    }
}));

// === DATABASE CONNECTION ===
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch((err) => console.log('❌ MongoDB Connection Error:', err));

// === PASSPORT AUTHENTICATION SETUP ===
app.use(passport.initialize());
app.use(passport.session());

// Configure Passport to use the Local Strategy provided by passport-local-mongoose
passport.use(User.createStrategy());

// Serialize and Deserialize user data into/from the session
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// === API ROUTES ===
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const cropRoutes = require('./routes/crop');
app.use('/api/crops', cropRoutes);

const orderRoutes = require('./routes/order');
app.use('/api/orders', orderRoutes);

const contactRoutes = require('./routes/contact');
app.use('/api', contactRoutes);

const adminRoutes = require('./routes/admin');
app.use('/api', adminRoutes);

// === HEALTH CHECK ROUTE ===
// Basic route to verify if the backend server is running perfectly
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to KrishiSetu API! Server is running perfectly.' });
});

// === START SERVER ===
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is flying on port ${PORT}`);
});