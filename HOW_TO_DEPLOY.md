# How to deploy khalilbahri.art — step by step

Follow every step in order. Don't skip anything.

---

## PART 1 — Install the tools on your computer (do this once)

### 1. Install Node.js
- Go to: https://nodejs.org
- Click the big green "LTS" button
- Download and install it like a normal program
- To verify: open your terminal and type: node --version (should show a number)

### 2. Install VS Code (code editor)
- Go to: https://code.visualstudio.com
- Download and install

### 3. Install Git
- Go to: https://git-scm.com
- Download and install

---

## PART 2 — Create your free accounts (do this once)

### 4. MongoDB Atlas (free database)
- Go to: https://cloud.mongodb.com
- Click "Try Free" → create account
- Create a new project called "khalil-bahri"
- Click "Build a Database" → choose FREE tier (M0)
- Choose a region close to you → click Create
- Create a database user: username = khalil, password = choose something strong → WRITE IT DOWN
- Under "Network Access" → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)
- Click "Connect" on your cluster → "Drivers" → copy the connection string
  It looks like: mongodb+srv://khalil:PASSWORD@cluster0.xxxxx.mongodb.net/
  Replace <password> with your real password
  Add the database name at the end: mongodb+srv://khalil:PASSWORD@cluster0.xxxxx.mongodb.net/khalil-bahri

### 5. Cloudinary (free image storage)
- Go to: https://cloudinary.com
- Sign up free
- After login, go to your Dashboard
- Copy these 3 values (you'll need them later):
  - Cloud Name
  - API Key
  - API Secret

### 6. GitHub (free code hosting)
- Go to: https://github.com
- Create a free account

### 7. Render (free backend hosting)
- Go to: https://render.com
- Sign up with your GitHub account

### 8. Vercel (free frontend hosting)
- Go to: https://vercel.com
- Sign up with your GitHub account

---

## PART 3 — Set up the project on your computer

### 9. Open VS Code
- Open VS Code
- File → Open Folder → select the khalil-bahri folder you downloaded

### 10. Set up the BACKEND
Open the terminal in VS Code (Terminal → New Terminal) and type:

```
cd backend
npm install
```

Now create the .env file:
- In VS Code, open the backend folder
- Create a new file called: .env
- Copy this inside and fill in YOUR values:

```
MONGODB_URI=mongodb+srv://khalil:YOURPASSWORD@cluster0.xxxxx.mongodb.net/khalil-bahri
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_PASSWORD=choose_any_secret_password_you_want
PORT=5000
```

To test it locally:
```
npm run dev
```
You should see: "Connected to MongoDB" and "Server running on port 5000"

### 11. Set up the FRONTEND
Open a NEW terminal tab and type:

```
cd frontend
npm install
```

Create a .env file inside the frontend folder:
```
VITE_API_URL=http://localhost:5000
VITE_ADMIN_PASSWORD=same_password_as_backend
```

To test it locally:
```
npm run dev
```
Open http://localhost:5173 in your browser → you see your site!

---

## PART 4 — Put it online

### 12. Push the code to GitHub
In the terminal (in the khalil-bahri root folder):

```
git init
git add .
git commit -m "first commit"
```

Then on GitHub:
- Click "New repository"
- Name it: khalil-bahri
- Click "Create repository"
- Copy the commands it shows you under "push an existing repository"
- Paste them in your terminal

### 13. Deploy the BACKEND on Render
- Go to https://render.com
- New → Web Service
- Connect your GitHub → select khalil-bahri repo
- Settings:
  - Name: khalil-bahri-api
  - Root directory: backend
  - Build command: npm install
  - Start command: node server.js
- Click "Add Environment Variables" and add ALL the variables from your .env file
- Also add: FRONTEND_URL = https://khalilbahri.vercel.app (you'll update this later)
- Click "Create Web Service"
- Wait ~3 minutes → Render gives you a URL like: https://khalil-bahri-api.onrender.com
- COPY THIS URL

### 14. Deploy the FRONTEND on Vercel
- Go to https://vercel.com
- New Project → Import your GitHub repo
- Root directory: frontend
- Add Environment Variables:
  - VITE_API_URL = https://khalil-bahri-api.onrender.com  (the URL from Render)
  - VITE_ADMIN_PASSWORD = your_admin_password
- Click Deploy
- Vercel gives you a URL like: https://khalil-bahri.vercel.app
- Your site is LIVE!

### 15. Add your custom domain (optional, ~10€/year)
- Buy khalilbahri.art on https://namecheap.com
- In Vercel → your project → Settings → Domains → add khalilbahri.art
- Follow Vercel's instructions to point the domain

---

## HOW TO USE THE SITE

Once live, go to your site URL.
In the bottom right of the nav, click "Admin" (it's subtle, barely visible).
Enter your ADMIN_PASSWORD.
Now you can:
- Add artworks (click the + zone)
- Click any artwork to edit or delete it
- Mark artworks as Sold

Visitors see the gallery normally and can click "Inquire to purchase" to email you.

---

## IF SOMETHING DOESN'T WORK

- Backend not connecting: check your MONGODB_URI is correct, check Network Access in MongoDB allows all IPs
- Images not uploading: check your Cloudinary keys
- Frontend shows error: check VITE_API_URL points to the correct Render URL
- Admin login fails: check ADMIN_PASSWORD is exactly the same in both .env files
