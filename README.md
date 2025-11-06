🐋 Whale Tracker

Track large cryptocurrency transactions in real time — a full-stack web app built with React + Vite on the client and Express + MongoDB on the server.

🚀 Features

🔍 Live Whale Detection — monitor large wallet movements across popular blockchains.

📊 Interactive Dashboard — responsive charts & tables built with Tailwind CSS.

⚙️ REST API Backend — Node.js + Express + MongoDB for secure data storage.

🔐 Authentication — JWT-based signup/login with protected routes.

📫 Email Notifications — optional alerts for selected wallets.

🌐 Full Deployment Setup — ready for Render (server) + Vercel/Netlify (client).

🧰 Tech Stack
Layer	Technology
Frontend	React (Vite), Tailwind CSS, Axios
Backend	Node.js, Express.js
Database	MongoDB + Mongoose
Auth	JWT + Bcrypt
Deployment	Render (server), Netlify/Vercel (client)
🛠️ Installation & Setup
1️⃣ Clone the Repo
git clone https://github.com/Rihofficial/whale-tracker.git
cd whale-tracker

2️⃣ Install Dependencies
Backend
cd server
npm install

Frontend
cd ../client
npm install

3️⃣ Environment Variables

Create server/.env using this template:

PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
CLIENT_URL=http://localhost:5173


Create client/.env (for Vite):

VITE_API_URL=http://localhost:5000


⚠️ Never commit real .env files — only share .env.example.

4️⃣ Run the App Locally
Backend
cd server
npm start

Frontend
cd client
npm run dev


Open your browser at http://localhost:5173

🌍 Deployment Guide (Render + Vercel)

Backend on Render

Root Directory → server

Build Command → npm install

Start Command → node server.js

Add all environment variables in the Render dashboard

Frontend on Vercel or Netlify

Set VITE_API_URL to your Render backend URL

Build Command → npm run build

Output Directory → dist



🤝 Contributing

Pull requests are welcome!

Fork the repo

Create a feature branch (git checkout -b feature/amazing-feature)

Commit changes (git commit -m "Add new feature")

Push to the branch and open a PR



👨‍💻 Author

Abejoye Timothy

🌐 LinkedIn
https://www.linkedin.com/in/abejoye-timothy/

💻 GitHub
https://github.com/Rihofficial
