# Tasmim Ahmed Portfolio — Hosting Ready Setup Guide

This project is now prepared for real hosting with:

1. A frontend portfolio website.
2. Clickable project buttons/cards.
3. A real backend contact form using Node.js, Express, Nodemailer, and Gmail SMTP.
4. Secure `.env` variables for email credentials.
5. Beginner-friendly local setup and hosting instructions.

---

## 1. What was fixed

### Project section

The old project buttons were using `href="#"`, so they did not open real project links.

Now the project links are controlled from one easy file:

```txt
project-links.js
```

You can add any of these link types:

- Figma file link
- Live website link
- Behance link
- GitHub link
- Any other external project link

When a real URL is added, the project button opens in a new tab.
The project card also becomes clickable.

### Contact form

The contact form now has these required fields:

- Name
- Email
- Subject
- Message

The backend sends the message to:

```txt
tasmimahmed44@gmail.com
```

The visitor email is added as `replyTo`, so you can reply directly from Gmail.

---

## 2. Main files you need to know

```txt
index.html          Main homepage
projects.html       Full projects page
style.css           All design and styling
script.js           Frontend interactions, form submit, project link behavior
project-links.js    Easy place to add/change project links
config.js           Backend URL setting for separate frontend/backend hosting
server.js           Node.js + Express backend contact form API
.env.example        Example environment variable file
package.json        Project dependencies and commands
README.md           This beginner setup guide
```

---

## 3. How to add or change project links

Open this file:

```txt
project-links.js
```

You will see this:

```js
window.PROJECT_LINKS = {
  cbuy: {
    label: 'Live Project',
    url: ''
  },
  procam: {
    label: 'Live Project',
    url: ''
  },
  orbit: {
    label: 'Live Project',
    url: ''
  },
  carRental: {
    label: 'Live Project',
    url: ''
  },
  ecosys: {
    label: 'Live Project',
    url: ''
  },
  bmwM4: {
    label: 'Live Project',
    url: ''
  }
};
```

Paste your real link inside `url`.

Example for a Figma file:

```js
cbuy: {
  label: 'Open Figma',
  url: 'https://www.figma.com/file/your-real-figma-link'
}
```

Example for a live website:

```js
procam: {
  label: 'Live Website',
  url: 'https://your-project.netlify.app'
}
```

Example for Behance:

```js
orbit: {
  label: 'View Case Study',
  url: 'https://www.behance.net/gallery/your-project'
}
```

Important:

- Always use a full link starting with `https://`.
- Do not remove the project keys like `cbuy`, `procam`, `orbit`.
- Only edit `label` and `url`.

---

## 4. Contact form technology used

This project uses:

```txt
Node.js + Express + Nodemailer + Gmail SMTP
```

Why this option:

- It is a real backend, not only `mailto:`.
- It sends email directly to your Gmail inbox.
- It keeps your Gmail App Password safe inside `.env`.
- It works well on Render.
- It is easier for beginners than building a database or a full custom mail system.

---

## 5. Install Node.js

Before running the project, install Node.js from:

```txt
https://nodejs.org/
```

Recommended: install the LTS version.

After installation, open Terminal or Command Prompt and check:

```bash
node -v
npm -v
```

If both commands show version numbers, Node.js is installed correctly.

---

## 6. Run the project on localhost

### Step 1: Open the project folder

Open Terminal inside the project folder.

Example:

```bash
cd your-project-folder-name
```

### Step 2: Install dependencies

Run:

```bash
npm install
```

This installs Express, Nodemailer, and other required packages.

### Step 3: Create your real `.env` file

You already have:

```txt
.env.example
```

Make a copy and rename it to:

```txt
.env
```

On Mac/Linux:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
copy .env.example .env
```

### Step 4: Edit `.env`

Open `.env` and add your real Gmail App Password.

Example:

```env
NODE_ENV=development
PORT=3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=tasmimahmed44@gmail.com
SMTP_PASS=your-16-character-gmail-app-password
CONTACT_TO_EMAIL=tasmimahmed44@gmail.com

FRONTEND_URLS=
```

Important:

- Do not use your normal Gmail password.
- Use a Gmail App Password.
- Do not upload `.env` to GitHub.
- `.env` is already added inside `.gitignore`.

### Step 5: Start the website locally

For normal run:

```bash
npm start
```

For development auto-restart:

```bash
npm run dev
```

Then open this in your browser:

```txt
http://localhost:3000
```

---

## 7. How to get Gmail App Password

You need 2-Step Verification turned on in your Google Account.

Basic process:

1. Open your Google Account settings.
2. Go to Security.
3. Turn on 2-Step Verification if it is not already on.
4. Search for App Passwords.
5. Create an app password for Mail.
6. Copy the 16-character password.
7. Paste it into `.env` as `SMTP_PASS`.

Example:

```env
SMTP_PASS=abcd efgh ijkl mnop
```

If Google shows spaces, you can paste it with or without spaces.

---

## 8. Test the contact form locally

1. Start the project:

```bash
npm start
```

2. Open:

```txt
http://localhost:3000
```

3. Go to the Contact section.
4. Fill in:

```txt
Name
Email
Subject
Message
```

5. Click Submit.
6. If your `.env` is correct, the message will arrive at:

```txt
tasmimahmed44@gmail.com
```

7. Open the email in Gmail and click Reply. The reply should go to the visitor email because the backend uses `replyTo`.

---

## 9. Check if backend is running

Open:

```txt
http://localhost:3000/api/health
```

You should see:

```json
{
  "success": true,
  "message": "Portfolio backend is running."
}
```

---

## 10. Best hosting option for a beginner

Best beginner option for this exact project:

```txt
Render Web Service
```

Why Render is easiest here:

- This project already has a Node.js backend.
- Render can run `server.js` directly.
- The same Render app can serve both frontend and backend.
- You do not need to connect Netlify frontend with a separate backend.
- Your contact form can call `/api/contact` directly.

---

## 11. Deploy everything on Render — recommended

### Step 1: Upload project to GitHub

Upload the full project folder to a GitHub repository.

Do not upload:

```txt
node_modules
.env
messages
```

They are already ignored by `.gitignore`.

### Step 2: Create Render Web Service

1. Go to Render.
2. Click New.
3. Choose Web Service.
4. Connect your GitHub repository.
5. Use these settings:

```txt
Environment: Node
Build Command: npm install
Start Command: npm start
```

### Step 3: Add Render environment variables

Add these in Render Environment settings:

```env
NODE_ENV=production
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=tasmimahmed44@gmail.com
SMTP_PASS=your-16-character-gmail-app-password
CONTACT_TO_EMAIL=tasmimahmed44@gmail.com
```

Optional if you host frontend separately:

```env
FRONTEND_URLS=https://your-site.netlify.app
```

If frontend and backend are both on the same Render service, you can leave `FRONTEND_URLS` empty.

### Step 4: Deploy

Click Deploy.

After deployment, open your Render URL.

Example:

```txt
https://your-project-name.onrender.com
```

Test:

```txt
https://your-project-name.onrender.com/api/health
```

Then test the contact form.

---

## 12. Netlify frontend + Render backend option

Use this only if you want the frontend on Netlify and backend on Render.

### Step 1: Deploy backend on Render

Follow the Render steps above first.

Your backend URL will look like:

```txt
https://your-backend-name.onrender.com
```

### Step 2: Edit `config.js`

Open:

```txt
config.js
```

Change this:

```js
window.PORTFOLIO_API_BASE_URL = '';
```

To this:

```js
window.PORTFOLIO_API_BASE_URL = 'https://your-backend-name.onrender.com';
```

### Step 3: Set backend CORS

In Render environment variables, add your Netlify URL:

```env
FRONTEND_URLS=https://your-site-name.netlify.app
```

### Step 4: Deploy frontend on Netlify

On Netlify:

```txt
Build Command: leave empty
Publish Directory: .
```

Then test the contact form from the Netlify live URL.

---

## 13. Vercel frontend + Render backend option

Use this only if you want frontend on Vercel and backend on Render.

### Step 1: Deploy backend on Render

Follow the Render backend steps first.

### Step 2: Edit `config.js`

```js
window.PORTFOLIO_API_BASE_URL = 'https://your-backend-name.onrender.com';
```

### Step 3: Set backend CORS in Render

```env
FRONTEND_URLS=https://your-site-name.vercel.app
```

### Step 4: Deploy frontend on Vercel

For this static frontend:

```txt
Framework Preset: Other
Build Command: leave empty
Output Directory: .
```

Then test the contact form from the Vercel live URL.

---

## 14. Important security notes

Do not put these in frontend files:

```txt
SMTP_PASS
Gmail password
API keys
Secret tokens
```

Only put secrets inside:

```txt
.env
```

For hosting, put secrets inside the hosting platform's Environment Variables settings.

---

## 15. Useful commands

Install dependencies:

```bash
npm install
```

Start project:

```bash
npm start
```

Start development mode:

```bash
npm run dev
```

Check JavaScript syntax:

```bash
npm run check
```

Check production dependencies:

```bash
npm audit --omit=dev
```

---

## 16. Troubleshooting

### Problem: Contact form says email service is not configured

Fix:

- Check `.env` exists.
- Check `SMTP_PASS` is added.
- Check `SMTP_USER` is your Gmail.
- Restart the server after editing `.env`.

### Problem: Gmail says password incorrect

Fix:

- Do not use your normal Gmail password.
- Use a Gmail App Password.
- Make sure 2-Step Verification is enabled.

### Problem: Netlify/Vercel frontend form does not submit

Fix:

- Make sure Render backend is live.
- Open `config.js` and add your Render backend URL.
- Add your frontend URL inside Render `FRONTEND_URLS`.

### Problem: Project buttons show “Add Project Link”

Fix:

- Open `project-links.js`.
- Paste a real URL in the correct project `url` field.
- Save and redeploy.

---

## 17. Final checklist before hosting

Before deploying, check these:

- [ ] `npm install` works.
- [ ] `npm start` works.
- [ ] `http://localhost:3000` opens.
- [ ] `http://localhost:3000/api/health` works.
- [ ] `.env` has Gmail App Password.
- [ ] Contact form sends email to Gmail.
- [ ] Project links are added in `project-links.js`.
- [ ] Project links open in a new tab.
- [ ] `.env` is not uploaded to GitHub.
- [ ] `node_modules` is not uploaded to GitHub.

