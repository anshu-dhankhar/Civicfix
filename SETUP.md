# 🚦 CivicFix — Complete Setup Guide

## Project Structure

```
civicfix/
├── server/             ← Node.js + Express backend
│   ├── index.js
│   ├── package.json
│   ├── .env.example
│   ├── models/         (User, Issue, Notification)
│   ├── routes/         (auth, issues, authority, upload)
│   ├── middleware/     (auth.js)
│   └── utils/          (cloudinary.js)
│
└── client/             ← React + Vite frontend
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/        (index.js — all Axios calls)
        ├── context/    (AuthContext.jsx)
        └── pages/      (Home, MapPage, ReportPage, IssueDetail,
                         Dashboard, AuthorityPanel, Leaderboard,
                         LoginPage, RegisterPage)
```

---

## ✅ Prerequisites

Install these before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | included with Node |
| Git | any | https://git-scm.com |

---

## Step 1 — Set Up MongoDB Atlas (Free)

1. Go to https://cloud.mongodb.com and create a free account
2. Click **"Build a Database"** → choose **Free M0 tier**
3. Choose a cloud provider (AWS) and region (closest to you)
4. Set a **username** and **password** (remember these!)
5. Under **"Network Access"**, click **Add IP Address** → **Allow Access from Anywhere** (0.0.0.0/0)
6. Under **"Database"**, click **Connect** → **Connect your application**
7. Copy the connection string — it looks like:
   ```
   mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
8. Replace `<password>` with your actual password and add the database name:
   ```
   mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/civicfix?retryWrites=true&w=majority
   ```

---

## Step 2 — Set Up Cloudinary (Free Image Hosting)

1. Go to https://cloudinary.com and create a free account
2. From your Dashboard, copy:
   - **Cloud Name** (e.g. `dxyz12abc`)
   - **API Key** (e.g. `123456789012345`)
   - **API Secret** (e.g. `abcdefghij_klmnop`)

---

## Step 3 — Set Up the Backend

Open a terminal and run these commands:

```bash
# Navigate to the server folder
cd civicfix/server

# Install all dependencies
npm install

# Create your environment file
cp .env.example .env
```

Now open `server/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/civicfix?retryWrites=true&w=majority
JWT_SECRET=make_this_a_long_random_string_like_civicfix_super_secret_2024
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
CLIENT_URL=http://localhost:5173
```

**Start the backend server:**

```bash
# For development (auto-restarts on file changes)
npm run dev

# For production
npm start
```

You should see:
```
✅ MongoDB connected
🚀 Server running on port 5000
```

Test it: Open http://localhost:5000 in your browser. You should see:
```json
{ "message": "CivicFix API running ✅" }
```

---

## Step 4 — Set Up the Frontend

Open a **new terminal** (keep the backend running):

```bash
# Navigate to the client folder
cd civicfix/client

# Install all dependencies
npm install

# Start the dev server
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 300ms
  ➜  Local:   http://localhost:5173/
```

Open http://localhost:5173 in your browser — you should see the CivicFix homepage!

---

## Step 5 — Create Test Accounts

### Create a Citizen account:
1. Go to http://localhost:5173/register
2. Select **"👤 Citizen"** role
3. Fill in name, email, password, and select a ward
4. Click **Create Account**

### Create an Authority account:
1. Go to http://localhost:5173/register
2. Select **"🏛️ Authority"** role  
3. Fill in name, email, password, and select the **same ward** you'll use for testing
4. Click **Create Account**

---

## Step 6 — Test the Full Flow

1. **Login as citizen** → go to `/report`
2. **Allow location access** when the browser asks
3. Fill in title, description, select category and ward
4. Upload a photo
5. Click "Capture My Location" then "Submit Report"
6. You'll be redirected to the issue detail page

7. **Open the map** at `/map` — your issue should appear as a red dot
8. **Login as authority** (different browser tab or incognito)
9. Go to `/authority` — your issue should appear in the list
10. Click the status update button — progress it through the states
11. **Switch back to citizen tab** — check `/dashboard` for notifications

---

## API Endpoints Reference

### Auth
```
POST   /api/auth/register     Register citizen or authority
POST   /api/auth/login        Login
GET    /api/auth/me           Get current user (protected)
```

### Issues
```
GET    /api/issues            List issues (with ?status=&category=&ward= filters)
GET    /api/issues/map        Lightweight issue data for map pins
GET    /api/issues/nearby     Issues near GPS coords (?lat=&lng=&radius=2000)
GET    /api/issues/stats      Analytics and leaderboard data
GET    /api/issues/my         Logged-in user's reports (protected)
GET    /api/issues/:id        Single issue detail
POST   /api/issues            Create issue with photo (multipart/form-data, protected)
POST   /api/issues/:id/upvote Toggle upvote (protected)
```

### Authority (protected + authority role)
```
GET    /api/authority/issues                  Issues in authority's ward
PATCH  /api/authority/issues/:id/status      Update issue status
GET    /api/authority/notifications           Get notifications
PATCH  /api/authority/notifications/:id/read Mark notification read
```

---

## Common Errors & Fixes

### "MongoDB connection error"
- Check your `MONGO_URI` in `.env` — password must not have `<` `>` around it
- Check MongoDB Atlas → Network Access → make sure 0.0.0.0/0 is allowed

### "Cloudinary upload failed"
- Double check `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- All three must be from the same Cloudinary account

### "Cannot GET /api/..." in browser
- Make sure the backend is running on port 5000
- The Vite proxy forwards `/api` requests automatically

### Map not loading
- Make sure `leaflet.css` is imported — it's in `index.html` via CDN
- Try refreshing once the map page loads

### CORS errors in browser
- Make sure `CLIENT_URL` in `.env` is exactly `http://localhost:5173`
- Restart the backend after changing `.env`

### Location not capturing
- Must be on `localhost` or `https://` — browser blocks GPS on HTTP
- Click "Allow" when the browser asks for location permission

---

## Deploying to Production

### Backend → Render.com (Free)
1. Push your `server/` folder to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo
4. Set Build Command: `npm install`
5. Set Start Command: `npm start`
6. Add all environment variables from your `.env`
7. Change `CLIENT_URL` to your Vercel frontend URL

### Frontend → Vercel (Free)
1. Push your `client/` folder to GitHub
2. Go to https://vercel.com → New Project
3. Connect your GitHub repo
4. Set Framework Preset: **Vite**
5. Add environment variable: `VITE_API_URL` = your Render backend URL
6. Update `client/src/api/index.js` to use:
   ```js
   const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
   ```

---

## Features Checklist

- [x] Citizen registration & login
- [x] Authority registration & login  
- [x] JWT-based authentication
- [x] Report issue with photo upload (Cloudinary)
- [x] GPS location capture
- [x] Public map with color-coded pins (Leaflet)
- [x] Issue detail with before/after photos
- [x] Status timeline
- [x] Upvoting system
- [x] Authority panel with status transitions
- [x] Real-time notifications (Socket.io)
- [x] Citizen dashboard with badge system
- [x] Public leaderboard / ward analytics
- [x] Geospatial nearby query (MongoDB 2dsphere)
- [x] Category & ward filtering
- [x] Mobile responsive design

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router v6, Vite |
| Map | Leaflet.js + react-leaflet |
| Styling | Custom CSS (no frameworks) |
| HTTP | Axios |
| Real-time | Socket.io |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcrypt |
| Images | Multer + Cloudinary |
| Hosting | Vercel (frontend) + Render (backend) |
