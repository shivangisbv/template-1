/**
 * Precision Draft Co. — backend server
 * Serves the static site and powers:
 *   POST /api/enquiry   -> saves a contact-form submission
 *   POST /api/chatbot   -> replies to chatbot questions
 *   GET  /api/enquiries -> (simple, unprotected) list of saved enquiries — handy for local testing
 *
 * Run:
 *   npm install
 *   npm start
 * Then open http://localhost:3000
 */

const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const ENQUIRY_FILE = path.join(DATA_DIR, "enquiries.json");

// Make sure our tiny "database" file exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ENQUIRY_FILE)) fs.writeFileSync(ENQUIRY_FILE, "[]");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- helpers ----------

function readEnquiries() {
  try {
    return JSON.parse(fs.readFileSync(ENQUIRY_FILE, "utf-8"));
  } catch (err) {
    return [];
  }
}

function saveEnquiry(entry) {
  const all = readEnquiries();
  all.unshift(entry);
  fs.writeFileSync(ENQUIRY_FILE, JSON.stringify(all, null, 2));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- routes ----------

app.post("/api/enquiry", (req, res) => {
  const { name, email, phone, service, message } = req.body || {};

  const errors = {};
  if (!name || !name.trim()) errors.name = "Enter your name.";
  if (!email || !isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (!message || !message.trim()) errors.message = "Tell us a bit about the project.";

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ ok: false, errors });
  }

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: name.trim(),
    email: email.trim(),
    phone: (phone || "").trim(),
    service: service || "Not specified",
    message: message.trim(),
    receivedAt: new Date().toISOString(),
  };

  saveEnquiry(entry);

  // To actually send an email notification, plug in nodemailer here, e.g.:
  //
  // const nodemailer = require("nodemailer");
  // const transporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  // transporter.sendMail({ from: user, to: "sales@yourcompany.com", subject: `New enquiry from ${entry.name}`, text: entry.message });

  console.log("New enquiry saved:", entry.id, entry.email);

  return res.status(200).json({
    ok: true,
    message: "Thanks — your enquiry has been received. Our team will get back to you within one business day.",
  });
});

app.get("/api/enquiries", (req, res) => {
  res.json(readEnquiries());
});

// ---------- chatbot ----------

const CHAT_RULES = [
  { keys: ["hour", "open", "time"], reply: "We're online Monday–Saturday, 9 AM–7 PM IST. Enquiries submitted outside those hours are answered the next business morning." },
  { keys: ["service", "offer", "provide", "what do you do"], reply: "We provide CAD design, 3D prototyping, FEA/simulation, reverse engineering, and manufacturing drawing packages. Check the Services page for details on each." },
  { keys: ["price", "cost", "quote", "budget"], reply: "Pricing depends on part complexity and turnaround. Share your project on the Contact page and we'll send a fixed quote within one business day." },
  { keys: ["turnaround", "fast", "how long", "timeline", "deliver"], reply: "Most concept-to-drawing packages ship in 5–10 business days — about 40% faster than typical agency timelines, since design and simulation run in parallel here." },
  { keys: ["team", "engineer", "who"], reply: "Our team is on the Team page — mechanical, simulation, and manufacturing engineers, each with 8+ years in their specialty." },
  { keys: ["portfolio", "project", "example", "client", "work"], reply: "You can browse finished projects on the Portfolio page, spanning consumer products, industrial equipment, and medical devices." },
  { keys: ["found", "start", "history", "about", "when"], reply: "Precision Draft Co. was founded in 2014. Full story and milestones are on the About page." },
  { keys: ["contact", "reach", "email", "phone", "call"], reply: "Fastest way to reach us is the enquiry form on the Contact page — or hello@precisiondraft.co." },
  { keys: ["hi", "hello", "hey"], reply: "Hi! I can answer questions about our services, pricing, turnaround, or how to get a quote. What would you like to know?" },
];

function matchReply(message) {
  const text = (message || "").toLowerCase();
  for (const rule of CHAT_RULES) {
    if (rule.keys.some((k) => text.includes(k))) return rule.reply;
  }
  return "Good question — for anything that specific, it's best to send details through the Contact form and our team will follow up directly. Is there anything about our services, pricing, or turnaround I can help with in the meantime?";
}

app.post("/api/chatbot", (req, res) => {
  const { message } = req.body || {};
  if (!message || !message.trim()) {
    return res.status(400).json({ ok: false, reply: "Type a question and I'll do my best to help." });
  }
  return res.json({ ok: true, reply: matchReply(message) });
});

app.listen(PORT, () => {
  console.log(`Precision Draft Co. site running at http://localhost:${PORT}`);
});
