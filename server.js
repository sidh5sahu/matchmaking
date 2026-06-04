// server.js — MatchMaking + Dating + Hookup + Marriage App
const express  = require('express');
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');
const jwt      = require('jsonwebtoken');
const cors     = require('cors');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');

const app  = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'matchmaking_secret_key_change_in_prod';

// Ensure uploads folder exists
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── MongoDB ──────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/matchmaking';
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => { console.error('❌ MongoDB connection error:', err.message); process.exit(1); });

// ─── Schemas ──────────────────────────────────────────────────────────────────
const LOOKING_FOR_VALUES = ['dating', 'hookup', 'marriage', 'friendship'];

const userSchema = new mongoose.Schema({
    username:    { type: String, required: true, unique: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:    { type: String, required: true },
    firstName:   { type: String, required: true, trim: true },
    lastName:    { type: String, required: true, trim: true },
    dateOfBirth: { type: Date,   required: true },
    gender:      { type: String, enum: ['male', 'female', 'other'], required: true },
    orientation: { type: String, enum: ['straight', 'gay', 'lesbian', 'bisexual', 'other'], required: true },
    bio:         { type: String, default: '', maxlength: 500 },
    interests:   [{ type: String, trim: true }],
    // What this user is looking for (can be multiple)
    lookingFor:  [{ type: String, enum: LOOKING_FOR_VALUES }],
    location: {
        city:    String,
        country: String,
        coordinates: { lat: Number, lng: Number }
    },
    profilePicture: { type: String },
    photos:      [{ type: String }],
    height:      { type: Number }, // cm
    education:   { type: String, enum: ['high_school', 'college', 'bachelors', 'masters', 'phd', 'other', ''] },
    religion:    { type: String },
    drinking:    { type: String, enum: ['never', 'sometimes', 'often', ''] },
    smoking:     { type: String, enum: ['never', 'sometimes', 'often', ''] },
    preferences: {
        ageRange:    { min: Number, max: Number },
        distance:    Number,
        gender:      { type: String, enum: ['male', 'female', 'other', 'all'], default: 'all' },
        orientation: { type: String, enum: ['straight', 'gay', 'lesbian', 'bisexual', 'other', 'all'], default: 'all' },
        lookingFor:  [{ type: String, enum: LOOKING_FOR_VALUES }] // what you want to find
    },
    verified:   { type: Boolean, default: false },
    lastActive: { type: Date,    default: Date.now },
    createdAt:  { type: Date,    default: Date.now },
    isOnline:   { type: Boolean, default: false }
});

const likeSchema = new mongoose.Schema({
    from:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    to:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now }
});
likeSchema.index({ from: 1, to: 1 }, { unique: true });

const matchSchema = new mongoose.Schema({
    user1:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    user2:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    matchedAt: { type: Date,    default: Date.now },
    isClosed:  { type: Boolean, default: false }
});

const messageSchema = new mongoose.Schema({
    sender:              { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content:             { type: String, required: true, maxlength: 2000 },
    timestamp:           { type: Date,    default: Date.now },
    isRead:              { type: Boolean, default: false },
    isDeletedBySender:   { type: Boolean, default: false },
    isDeletedByReceiver: { type: Boolean, default: false }
});

const User    = mongoose.model('User',    userSchema);
const Like    = mongoose.model('Like',    likeSchema);
const Match   = mongoose.model('Match',   matchSchema);
const Message = mongoose.model('Message', messageSchema);

// ─── File Upload ──────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename:    (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files allowed'));
        cb(null, true);
    }
});

// ─── Auth Middleware ──────────────────────────────────────────────────────────
const authenticateToken = (req, res, next) => {
    const token = (req.headers['authorization'] || '').split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access token required' });
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// Optional auth — sets req.user if token present but doesn't block
const optionalAuth = (req, res, next) => {
    const token = (req.headers['authorization'] || '').split(' ')[1];
    if (token) {
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (!err) req.user = user;
            next();
        });
    } else next();
};

// ─── Routes ──────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// 1. Register
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password, firstName, lastName,
                dateOfBirth, gender, orientation, lookingFor } = req.body;

        if (!username || !email || !password || !firstName || !lastName || !dateOfBirth || !gender || !orientation)
            return res.status(400).json({ message: 'All required fields must be filled' });
        if (password.length < 6)
            return res.status(400).json({ message: 'Password must be at least 6 characters' });

        const exists = await User.findOne({ $or: [{ email }, { username }] });
        if (exists) return res.status(409).json({ message: 'Email or username already taken' });

        const hashed = await bcrypt.hash(password, 12);
        const user   = await User.create({
            username, email, password: hashed,
            firstName, lastName, dateOfBirth, gender, orientation,
            lookingFor: Array.isArray(lookingFor) ? lookingFor : (lookingFor ? [lookingFor] : ['dating'])
        });

        const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            message: 'Registered successfully', token,
            user: { id: user._id, username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName, lookingFor: user.lookingFor }
        });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 2. Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password)))
            return res.status(401).json({ message: 'Invalid credentials' });

        user.lastActive = new Date(); user.isOnline = true; await user.save();
        const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            message: 'Login successful', token,
            user: { id: user._id, username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName, lookingFor: user.lookingFor }
        });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 3. Get My Profile
app.get('/api/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 4. Update Profile
app.put('/api/profile', authenticateToken, async (req, res) => {
    try {
        const { password, email, username, ...updates } = req.body;
        const user = await User.findByIdAndUpdate(req.user.userId, { $set: updates }, { new: true, runValidators: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'Profile updated', user });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 5. Upload Profile Picture
app.post('/api/profile/upload', authenticateToken, upload.single('profilePicture'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        const url  = `/uploads/${req.file.filename}`;
        const user = await User.findByIdAndUpdate(req.user.userId, { profilePicture: url }, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'Profile picture updated', profilePicture: url });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 6. Get Matches — filtered by preference (lookingFor), gender, age
app.get('/api/matches', optionalAuth, async (req, res) => {
    try {
        const page  = Math.max(1, parseInt(req.query.page)  || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 12);
        const skip  = (page - 1) * limit;

        let query = {};

        // If logged in, apply preference-based filtering
        if (req.user) {
            const me = await User.findById(req.user.userId);
            if (me) {
                query._id = { $ne: me._id };
                // Filter by what logged-in user is looking for (pref.lookingFor)
                if (me.preferences?.lookingFor?.length) {
                    query.lookingFor = { $in: me.preferences.lookingFor };
                }
                // Filter by preferred gender
                if (me.preferences?.gender && me.preferences.gender !== 'all') {
                    query.gender = me.preferences.gender;
                }
                // Filter by preferred age range
                if (me.preferences?.ageRange?.min || me.preferences?.ageRange?.max) {
                    const today = new Date();
                    query.dateOfBirth = {};
                    if (me.preferences.ageRange.max)
                        query.dateOfBirth.$gte = new Date(today.getFullYear() - me.preferences.ageRange.max, today.getMonth(), today.getDate());
                    if (me.preferences.ageRange.min)
                        query.dateOfBirth.$lte = new Date(today.getFullYear() - me.preferences.ageRange.min, today.getMonth(), today.getDate());
                }
            }
        }

        const [matches, total] = await Promise.all([
            User.find(query).select('-password -preferences').skip(skip).limit(limit),
            User.countDocuments(query)
        ]);

        res.json({ matches, total, page, totalPages: Math.ceil(total / limit) });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 7. Search / Filter
app.get('/api/search', optionalAuth, async (req, res) => {
    try {
        const { query, min_age, max_age, gender, looking_for } = req.query;
        let mq = {};

        if (query?.trim()) {
            const q = query.trim();
            mq.$or = [
                { username:          { $regex: q, $options: 'i' } },
                { firstName:         { $regex: q, $options: 'i' } },
                { lastName:          { $regex: q, $options: 'i' } },
                { bio:               { $regex: q, $options: 'i' } },
                { interests:         { $regex: q, $options: 'i' } },
                { 'location.city':   { $regex: q, $options: 'i' } },
                { 'location.country':{ $regex: q, $options: 'i' } }
            ];
        }

        // Filter by lookingFor category
        if (looking_for && looking_for !== 'all') {
            mq.lookingFor = looking_for;
        }

        if (gender && gender !== 'all') mq.gender = gender;

        if (min_age || max_age) {
            const today = new Date();
            mq.dateOfBirth = {};
            if (max_age) mq.dateOfBirth.$gte = new Date(today.getFullYear() - parseInt(max_age), today.getMonth(), today.getDate());
            if (min_age) mq.dateOfBirth.$lte = new Date(today.getFullYear() - parseInt(min_age), today.getMonth(), today.getDate());
        }

        // Exclude self
        if (req.user) mq._id = { $ne: req.user.userId };

        const matches = await User.find(mq).select('-password -preferences').limit(60);
        res.json({ matches, total: matches.length });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 8. Like a User
app.post('/api/like/:userId', authenticateToken, async (req, res) => {
    try {
        const toId   = req.params.userId;
        const fromId = req.user.userId;
        if (toId === fromId.toString()) return res.status(400).json({ message: 'Cannot like yourself' });

        const toUser = await User.findById(toId);
        if (!toUser) return res.status(404).json({ message: 'User not found' });

        await Like.findOneAndUpdate({ from: fromId, to: toId }, { from: fromId, to: toId }, { upsert: true, new: true });

        // Check mutual like → create Match
        const mutual = await Like.findOne({ from: toId, to: fromId });
        if (mutual) {
            const exists = await Match.findOne({ $or: [{ user1: fromId, user2: toId }, { user1: toId, user2: fromId }] });
            if (!exists) await Match.create({ user1: fromId, user2: toId });
            return res.json({ message: "It's a match! 💕", matched: true, userId: toId });
        }

        res.json({ message: 'Liked!', matched: false, userId: toId });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 9. Dislike / Pass
app.post('/api/dislike/:userId', authenticateToken, async (req, res) => {
    try {
        await Like.deleteOne({ from: req.user.userId, to: req.params.userId });
        res.json({ message: 'Passed', userId: req.params.userId });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 10. Get User by ID
app.get('/api/user/:userId', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 11. My Matches
app.get('/api/matched-users', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const matches = await Match.find({ $or: [{ user1: userId }, { user2: userId }] });
        const ids = matches.map(m => m.user1.toString() === userId.toString() ? m.user2 : m.user1);
        const users = await User.find({ _id: { $in: ids } }).select('-password');
        res.json(users);
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 12. Messages (Get)
app.get('/api/messages', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const messages = await Message.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
            .populate('sender',   'username firstName lastName profilePicture')
            .populate('receiver', 'username firstName lastName profilePicture')
            .sort({ timestamp: -1 }).limit(100);
        res.json(messages);
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 13. Messages (Send)
app.post('/api/messages', authenticateToken, async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        if (!receiverId || !content?.trim()) return res.status(400).json({ message: 'Receiver and content required' });
        const msg = await Message.create({ sender: req.user.userId, receiver: receiverId, content: content.trim() });
        res.status(201).json({ message: 'Sent', data: msg });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// 14. Delete Account
app.delete('/api/account', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        await Promise.all([
            User.findByIdAndDelete(userId),
            Like.deleteMany({ $or: [{ from: userId }, { to: userId }] }),
            Match.deleteMany({ $or: [{ user1: userId }, { user2: userId }] }),
            Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] })
        ]);
        res.json({ message: 'Account deleted' });
    } catch (e) { res.status(500).json({ message: e.message }); }
});

// ─── Error handling ───────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Something went wrong' });
});
app.use((req, res) => {
    res.status(404).json({ message: `${req.method} ${req.path} not found` });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
