// Environment variables load karna sabse pehle zaroori hai
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const User = require('./models/User'); // User model import kar rahe hain



// Express App initialize karna
const app = express();

// ================= MIDDLEWARES =================

// Frontend (React) ko backend API se connect hone ki permission dena
// server.js mein purana app.use(cors()) hata kar ye dalo
app.use(cors({
    origin: 'http://localhost:5173', // Frontend ka address
    credentials: true, // 🔥 Iske bina cookie kabhi save nahi hogi
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Aane wale JSON data aur Form data ko backend me read karne ke liye
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session setup (Login state yaad rakhne ke liye zaroori)
// server.js mein session setup update karo
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false, 
    cookie: {
        httpOnly: true,
        secure: false, // Kyunki hum localhost par hain (HTTP), isliye false
        sameSite: 'lax', // 🔥 Browser ko cookie save karne deta hai
        maxAge: 1000 * 60 * 60 * 24 * 7 // 1 week
    }
}));


// ================= DATABASE CONNECTION =================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch((err) => console.log('❌ MongoDB Connection Error:', err));

// ================= PASSPORT SETUP =================
app.use(passport.initialize());
app.use(passport.session());

// Passport ko batana ki User model ki strategy use karni hai
passport.use(User.createStrategy());

// Session mein user ka data rakhna aur nikalna
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ================= API ROUTES =================
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const farmerRoutes = require('./routes/farmer');
app.use('/api/farmer', farmerRoutes);

const cropRoutes = require('./routes/crop');
app.use('/api/crops', cropRoutes);

const orderRoutes = require('./routes/order'); // Naya Order Route Import kiya
app.use('/api/orders', orderRoutes); // Backend ko order ka rasta bata diya

const contactRoutes = require('./routes/contact');
app.use('/api', contactRoutes);

const adminRoutes = require('./routes/admin');
app.use('/api', adminRoutes);

// ================= BASIC ROUTE (Test) =================
// Ye check karne ke liye ki backend zinda hai ya nahi
app.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to KrishiSetu API! Server is running perfectly.' });
});


// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is flying on port ${PORT}`);
});