// seed.js — rich seed data with lookingFor categories
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');

const userSchema = new mongoose.Schema({
    username: String, email: String, password: String,
    firstName: String, lastName: String,
    dateOfBirth: Date, gender: String, orientation: String,
    bio: String, interests: [String],
    lookingFor: [String],
    location: { city: String, country: String },
    profilePicture: String,
    height: Number, education: String, religion: String,
    drinking: String, smoking: String,
    verified: { type: Boolean, default: false },
    lastActive: { type: Date, default: Date.now },
    createdAt:  { type: Date, default: Date.now },
    isOnline:   { type: Boolean, default: false }
});
const User = mongoose.model('User', userSchema);

const seedUsers = [
    // Dating
    {
        username: 'aanya_k', email: 'aanya@example.com', password: 'pass1234',
        firstName: 'Aanya', lastName: 'Kapoor',
        dateOfBirth: new Date('1998-03-12'),
        gender: 'female', orientation: 'straight',
        lookingFor: ['dating', 'marriage'],
        bio: 'Hopeless romantic 🌹 | Loves chai, Bollywood, and long drives.',
        interests: ['Travel', 'Bollywood', 'Cooking', 'Yoga'],
        location: { city: 'Mumbai', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=400',
        height: 163, education: 'bachelors', religion: 'Hindu', drinking: 'sometimes', smoking: 'never'
    },
    {
        username: 'rohan_m', email: 'rohan@example.com', password: 'pass1234',
        firstName: 'Rohan', lastName: 'Mehta',
        dateOfBirth: new Date('1995-07-20'),
        gender: 'male', orientation: 'straight',
        lookingFor: ['dating'],
        bio: 'Software dev by day, guitarist by night 🎸 | Looking for a genuine connection.',
        interests: ['Music', 'Tech', 'Hiking', 'Coffee'],
        location: { city: 'Bangalore', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400',
        height: 178, education: 'masters', religion: 'Hindu', drinking: 'sometimes', smoking: 'never'
    },
    // Hookup
    {
        username: 'kai_v', email: 'kai@example.com', password: 'pass1234',
        firstName: 'Kai', lastName: 'Verma',
        dateOfBirth: new Date('2000-01-05'),
        gender: 'other', orientation: 'bisexual',
        lookingFor: ['hookup', 'friendship'],
        bio: 'Free spirit 🔥 | Art, EDM, and late-night adventures. No strings.',
        interests: ['Art', 'EDM', 'Nightlife', 'Photography'],
        location: { city: 'Delhi', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400',
        height: 170, education: 'college', religion: '', drinking: 'often', smoking: 'sometimes'
    },
    {
        username: 'sofia_r', email: 'sofia@example.com', password: 'pass1234',
        firstName: 'Sofia', lastName: 'Rao',
        dateOfBirth: new Date('1999-09-18'),
        gender: 'female', orientation: 'bisexual',
        lookingFor: ['hookup'],
        bio: 'Spontaneous, adventurous & fun 💫 | Living in the moment.',
        interests: ['Dancing', 'Fashion', 'Fitness', 'Travel'],
        location: { city: 'Hyderabad', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=400',
        height: 165, education: 'bachelors', religion: '', drinking: 'often', smoking: 'never'
    },
    // Marriage
    {
        username: 'priya_s', email: 'priya@example.com', password: 'pass1234',
        firstName: 'Priya', lastName: 'Sharma',
        dateOfBirth: new Date('1993-11-02'),
        gender: 'female', orientation: 'straight',
        lookingFor: ['marriage'],
        bio: 'Doctor 👩‍⚕️ | Family-oriented, traditional with a modern twist. Ready to settle down.',
        interests: ['Medicine', 'Cooking', 'Reading', 'Family'],
        location: { city: 'Pune', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=400',
        height: 158, education: 'masters', religion: 'Hindu', drinking: 'never', smoking: 'never'
    },
    {
        username: 'arjun_d', email: 'arjun@example.com', password: 'pass1234',
        firstName: 'Arjun', lastName: 'Desai',
        dateOfBirth: new Date('1990-04-14'),
        gender: 'male', orientation: 'straight',
        lookingFor: ['marriage'],
        bio: 'Entrepreneur 💼 | Looking for my life partner. Values family, loyalty, and laughter.',
        interests: ['Business', 'Cricket', 'Travel', 'Family'],
        location: { city: 'Ahmedabad', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400',
        height: 182, education: 'bachelors', religion: 'Hindu', drinking: 'never', smoking: 'never'
    },
    // Friendship
    {
        username: 'meera_t', email: 'meera@example.com', password: 'pass1234',
        firstName: 'Meera', lastName: 'Tiwari',
        dateOfBirth: new Date('1997-06-25'),
        gender: 'female', orientation: 'straight',
        lookingFor: ['friendship', 'dating'],
        bio: 'Artist & bookworm 📚🎨 | Looking for genuine friends and maybe something more.',
        interests: ['Art', 'Books', 'Chai', 'Indie Music'],
        location: { city: 'Kolkata', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=400',
        height: 160, education: 'bachelors', religion: 'Hindu', drinking: 'never', smoking: 'never'
    },
    {
        username: 'sam_p', email: 'sam@example.com', password: 'pass1234',
        firstName: 'Sam', lastName: 'Pillai',
        dateOfBirth: new Date('1996-08-30'),
        gender: 'male', orientation: 'gay',
        lookingFor: ['friendship', 'dating', 'hookup'],
        bio: 'Chef 🍳 | Foodie, traveler, dog lover. Open to connections of all kinds.',
        interests: ['Cooking', 'Travel', 'Dogs', 'Movies'],
        location: { city: 'Chennai', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400',
        height: 175, education: 'college', religion: '', drinking: 'sometimes', smoking: 'never'
    },
    // Mixed
    {
        username: 'nina_b', email: 'nina@example.com', password: 'pass1234',
        firstName: 'Nina', lastName: 'Bose',
        dateOfBirth: new Date('2001-02-14'),
        gender: 'female', orientation: 'lesbian',
        lookingFor: ['dating', 'friendship'],
        bio: 'Poet & dreamer 🌙 | Looking for a connection that feels like home.',
        interests: ['Poetry', 'Nature', 'Music', 'LGBTQ+'],
        location: { city: 'Jaipur', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=400',
        height: 162, education: 'college', religion: '', drinking: 'never', smoking: 'never'
    },
    {
        username: 'vikram_n', email: 'vikram@example.com', password: 'pass1234',
        firstName: 'Vikram', lastName: 'Nair',
        dateOfBirth: new Date('1988-12-10'),
        gender: 'male', orientation: 'straight',
        lookingFor: ['marriage', 'dating'],
        bio: 'Architect 🏛️ | Passionate about design, travel and building a life together.',
        interests: ['Architecture', 'Travel', 'Wine', 'Cinema'],
        location: { city: 'Kochi', country: 'India' },
        profilePicture: 'https://images.unsplash.com/photo-1463453091185-61582044d556?q=80&w=400',
        height: 180, education: 'masters', religion: 'Christian', drinking: 'sometimes', smoking: 'never'
    }
];

async function seed() {
    try {
        await mongoose.connect('mongodb://localhost:27017/matchmaking');
        console.log('Connected to MongoDB...');
        await User.deleteMany({});
        console.log('Cleared old users.');

        for (const u of seedUsers) {
            u.password = await bcrypt.hash(u.password, 10);
            await User.create(u);
            console.log(`✅ Created: ${u.firstName} ${u.lastName} [${u.lookingFor.join(', ')}]`);
        }

        console.log('\n🎉 Seed complete! Created', seedUsers.length, 'users.');
        process.exit(0);
    } catch (e) {
        console.error('Seed error:', e.message);
        process.exit(1);
    }
}

seed();
