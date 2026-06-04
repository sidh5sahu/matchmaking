# MatchMaking - Dating, Hookup, Marriage & Friendship App

A beautiful, modern, high-fidelity MatchMaking and Dating web application built with **Node.js, Express, MongoDB (Mongoose)**, and **Vanilla CSS + HTML5** featuring rich aesthetics, category-based preference filtering, and real-time conversation support.

## 🚀 Features

* **Intent-Based Matching & Preferences**: Match with people looking for the same type of relationship:
  * 💑 **Dating** (Romantic connections)
  * 🔥 **Hookup** (Casual, no strings fun)
  * 💍 **Marriage** (Serious, long-term commitment)
  * 🤝 **Friendship** (Platonic social circle)
* **Smart Filtering & Feed**: Filters profiles dynamically in the feed according to matching preferences (Preferred Gender, Orientation, Age Range, and Preferred Intent).
* **Search Panel**: Search by user interests, name, location, gender, and intent category.
* **Conversations & Instant Chat**: Full message history storage. Users can chat directly inside the app with any mutual match.
* **Dynamic Design**: Redesigned UI with Outfit Google Font, elegant gradients, responsive card layout, skeleton loaders, and interactive toast alerts.
* **Database Seeding**: Easily seed the MongoDB instance with rich, realistic profiles.

---

## 🛠️ Prerequisites

* **Node.js** (v16+)
* **MongoDB** (running locally on port `27017`)

---

## 💻 Setup & Run Instructions

### 1. Install Dependencies
In the root directory, run:
```bash
npm install
```

### 2. Seed the Database
Populate MongoDB with 10 realistic profiles with various relationship intents:
```bash
node seed.js
```

### 3. Start the Server
Start the Express server on port `5000`:
```bash
node server.js
```

### 4. Access the App
Open `matchmaking.html` directly in any web browser, or serve it locally.

---

## 🔒 API Endpoints

### Auth
* `POST /api/register` - Create account with intent preferences.
* `POST /api/login` - Login.

### Profile
* `GET /api/profile` - Fetch current user profile.
* `PUT /api/profile` - Update profile details & matching preferences.
* `POST /api/profile/upload` - Upload profile picture.

### Matching & Search
* `GET /api/matches` - Paginated matches matching user's intent & gender preferences.
* `GET /api/search` - Search/filter profiles.
* `POST /api/like/:userId` - Like a profile (mutual likes create a Match).
* `POST /api/dislike/:userId` - Dislike / pass.
* `GET /api/matched-users` - Fetch mutual matches (contacts for chat).

### Messaging
* `GET /api/messages` - Get conversation history.
* `POST /api/messages` - Send a message to a match.
