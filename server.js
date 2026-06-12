require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const validator = require('validator');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const allowedOrigins = (process.env.FRONTEND_URLS || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin(origin, callback) {
    // Same-origin requests and server-to-server checks have no Origin header.
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.replace(/\/$/, '');

    // Development mode should be easy for beginners.
    if (NODE_ENV !== 'production') return callback(null, true);

    // If FRONTEND_URLS is empty, allow requests. For stronger security, add your
    // deployed frontend URL to FRONTEND_URLS in the hosting environment variables.
    if (!allowedOrigins.length || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    return callback(new Error('This frontend is not allowed to use the contact API.'));
  }
}));
app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again after 15 minutes.' }
});

function cleanText(value, maxLength) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMessage(value, maxLength) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

function validateContactPayload(body) {
  // Accept old field names too, so the backend stays forgiving while you edit.
  const name = cleanText(body.name || body.fullName, 80);
  const email = cleanText(body.email || body.emailAddress, 120).toLowerCase();
  const subject = cleanText(body.subject, 120);
  const message = cleanMessage(body.message, 1500);
  const website = cleanText(body.website, 120);

  if (website) return { spam: true, message: 'Spam detected.' };
  if (!name || name.length < 2) return { error: 'Please enter a valid name.' };
  if (!validator.isEmail(email)) return { error: 'Please enter a valid email address.' };
  if (!subject || subject.length < 3) return { error: 'Please enter a valid subject.' };
  if (!message || message.length < 10) return { error: 'Please write a message of at least 10 characters.' };

  const spamWords = ['casino', 'crypto investment', 'loan offer', 'viagra', 'adult dating'];
  const lowered = `${name} ${email} ${subject} ${message}`.toLowerCase();
  if (spamWords.some((word) => lowered.includes(word))) return { spam: true, message: 'Spam detected.' };

  return { data: { name, email, subject, message } };
}

async function saveMessage(data, req) {
  const dataDir = path.join(__dirname, 'messages');
  await fs.mkdir(dataDir, { recursive: true });
  const file = path.join(dataDir, 'contact-messages.jsonl');
  const record = {
    ...data,
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
    createdAt: new Date().toISOString()
  };
  await fs.appendFile(file, JSON.stringify(record) + '\n', 'utf8');
}

function getSmtpConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO_EMAIL } = process.env;
  const missing = [];

  if (!SMTP_HOST) missing.push('SMTP_HOST');
  if (!SMTP_PORT) missing.push('SMTP_PORT');
  if (!SMTP_USER) missing.push('SMTP_USER');
  if (!SMTP_PASS) missing.push('SMTP_PASS');
  if (!CONTACT_TO_EMAIL) missing.push('CONTACT_TO_EMAIL');

  if (missing.length) {
    throw new Error(`Email service is not configured. Missing: ${missing.join(', ')}`);
  }

  return { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO_EMAIL };
}

async function sendEmail(data) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO_EMAIL } = getSmtpConfig();

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });

  const safeName = validator.escape(data.name);
  const safeEmail = validator.escape(data.email);
  const safeSubject = validator.escape(data.subject);
  const safeMessage = validator.escape(data.message).replace(/\n/g, '<br>');

  await transporter.sendMail({
    from: `Portfolio Contact <${SMTP_USER}>`,
    to: CONTACT_TO_EMAIL,
    replyTo: data.email,
    subject: `Portfolio Contact: ${data.subject}`,
    text: `Name: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject}\n\nMessage:\n${data.message}`,
    html: `
      <h2>New Portfolio Message</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Email:</strong> ${safeEmail}</p>
      <p><strong>Subject:</strong> ${safeSubject}</p>
      <p><strong>Message:</strong></p>
      <p>${safeMessage}</p>
    `
  });
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Portfolio backend is running.' });
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const validation = validateContactPayload(req.body);

    if (validation.spam) {
      return res.status(200).json({ success: true, message: 'Message received.' });
    }

    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    await saveMessage(validation.data, req);
    await sendEmail(validation.data);

    return res.json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    if (NODE_ENV !== 'production') console.error(error);

    const emailConfigError = error.message && error.message.startsWith('Email service is not configured');
    return res.status(emailConfigError ? 500 : 502).json({
      success: false,
      message: emailConfigError
        ? 'Email service is not configured yet. Please set your .env SMTP values.'
        : 'Message could not be sent right now. Please try again later.'
    });
  }
});

app.use(express.static(__dirname));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Portfolio running on http://localhost:${PORT}`);
});
