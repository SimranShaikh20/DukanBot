# 🛒 DukanBot — AI-Powered Kirana Store Manager

> **OpenClaw + Groq + WhatsApp + Supabase** — A complete order management dashboard for Indian kirana stores that sends real WhatsApp messages through an OpenClaw AI agent.

![DukanBot Dashboard](./screenshots/dashboard.png)

---

## 📋 Table of Contents

- [What is DukanBot?](#what-is-dukanbot)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [How OpenClaw Powers This](#how-openclaw-powers-this)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [OpenClaw Setup](#openclaw-setup)
- [The DukanBot SKILL.md](#the-dukanbot-skillmd)
- [Environment Variables](#environment-variables)
- [Screenshots](#screenshots)
- [What I Learned](#what-i-learned)

---

## What is DukanBot?

Most kirana store owners in India manage orders on paper or in WhatsApp groups. They forget to send payment reminders. Customers don't get confirmations. Money is lost.

**DukanBot** solves this with a clean dashboard where store owners can:
- Track all orders with real-time status (Pending / Paid / Overdue)
- Send WhatsApp order confirmations and payment reminders **in one click**
- Let an OpenClaw AI agent handle customer WhatsApp replies automatically
- Never follow up manually again

The twist: every WhatsApp message is sent **through an OpenClaw agent running on Groq's LLaMA 3.3 70B** — not a manual link, a real AI-powered webhook.

---

## Features

### Dashboard
- Live stats: Orders Today, Pending Orders, Revenue Today (₹), Overdue Payments
- Recent orders table with customer name, items, amount, status
- Quick Reply panel — send WhatsApp message for the latest order in one click
- OpenClaw connection status indicator (green/red dot in navbar)

### Orders
- Add new orders with customer phone, items, amount
- Filter by status: All / Pending / Paid / Overdue
- Order detail modal with full WhatsApp message preview
- Mark as Paid / Overdue with one click
- All data stored in Supabase, scoped to each store's user account

### Reminders
- See all Pending and Overdue orders at once
- Send individual reminders via OpenClaw webhook
- "Send All" button — sends to every overdue customer with a 2s delay

### Settings
- Store name, owner name, UPI ID, WhatsApp number
- **OpenClaw Webhook URL** — paste your local OpenClaw endpoint here
- Test Connection button — confirms OpenClaw is live and receiving

### OpenClaw Setup Page (built into the app)
- Step-by-step install guide
- Full SKILL.md with Copy and Download buttons
- Webhook URL generator
- Test connection panel

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Tailwind CSS (via Lovable.dev) |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| AI Agent | OpenClaw (self-hosted gateway) |
| AI Model | Groq LLaMA 3.3 70B Versatile |
| Messaging | WhatsApp (via OpenClaw channel) |
| Hosting | Lovable.dev / Vercel |

---

## How OpenClaw Powers This

OpenClaw is not just mentioned in this project — it is the **core messaging engine**.

### The Flow

```
User clicks "Send Confirmation" in dashboard
        ↓
Dashboard sends POST to OpenClaw webhook (localhost:18789/webhook)
        ↓
OpenClaw agent receives the payload (order ID, customer number, message)
        ↓
Groq LLaMA 3.3 70B processes and formats the message
        ↓
OpenClaw sends WhatsApp message to customer via connected WhatsApp channel
        ↓
Dashboard shows "Sent via OpenClaw 🦞 ✓"
```

### Webhook Payload (Confirmation)

```json
{
  "message": "Hello Simran! Your order DKN-001 from Sharma Kirana Store worth ₹450 has been confirmed. Thank you! 🙏",
  "to": "+919876543210",
  "type": "confirmation",
  "order_id": "DKN-001"
}
```

### Webhook Payload (Payment Reminder)

```json
{
  "message": "Hello Simran, your payment of ₹450 for order DKN-001 from Sharma Kirana Store is overdue. Please pay on UPI: sharma@upi. Thank you! 🙏",
  "to": "+919876543210",
  "type": "reminder",
  "order_id": "DKN-001"
}
```

### What Happens When Customers Reply

The OpenClaw SKILL.md handles customer replies automatically:
- Customer replies "paid" → agent replies "Thank you! Payment received. 🙏"
- Customer replies "when ready" → agent replies with estimated time
- Any other reply → agent forwards a summary to the store owner

---

## Project Structure

```
dukanbot/
├── src/
│   ├── pages/
│   │   ├── Dashboard.jsx       ← main dashboard with stats + quick reply
│   │   ├── Orders.jsx          ← orders table, add/edit/filter
│   │   ├── Reminders.jsx       ← bulk reminder sender
│   │   ├── Settings.jsx        ← store settings + OpenClaw webhook URL
│   │   └── OpenClawSetup.jsx   ← full OpenClaw install guide + SKILL.md
│   ├── components/
│   │   ├── QuickReplyPanel.jsx ← sends via OpenClaw webhook
│   │   ├── OrderTable.jsx
│   │   ├── StatCard.jsx
│   │   └── NavBar.jsx          ← OpenClaw status dot indicator
│   └── lib/
│       ├── supabase.js         ← Supabase client
│       └── openclaw.js         ← webhook POST helper
├── skills/
│   └── dukanbot/
│       └── SKILL.md            ← OpenClaw skill file
├── .env.example
└── README.md
```

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/SimranShaikh20/dukanbot.git
cd dukanbot
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Run these SQL commands in the Supabase SQL editor:

```sql
-- Orders table
create table orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  order_id text not null,
  customer_name text not null,
  customer_phone text not null,
  items text not null,
  amount integer not null,
  status text check (status in ('PENDING', 'PAID', 'OVERDUE')) default 'PENDING',
  created_at timestamptz default now()
);

-- Store settings table
create table store_settings (
  user_id uuid references auth.users primary key,
  store_name text,
  owner_name text,
  upi_id text,
  whatsapp_number text,
  reminder_timing text,
  openclaw_webhook_url text
);

-- Enable Row Level Security
alter table orders enable row level security;
alter table store_settings enable row level security;

-- RLS Policies (each user sees only their own data)
create policy "Users can only see their own orders"
  on orders for all using (auth.uid() = user_id);

create policy "Users can only see their own settings"
  on store_settings for all using (auth.uid() = user_id);
```

### 3. Add environment variables

```bash
cp .env.example .env
```

Fill in your `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the app

```bash
npm run dev
```

---

## OpenClaw Setup

DukanBot needs OpenClaw running locally to send real WhatsApp messages.

### Install OpenClaw

```bash
# Requires Node.js v20+
npm install -g openclaw@latest

# Run setup wizard (use your Groq API key)
GROQ_API_KEY=gsk_your_key_here openclaw onboard --install-daemon
# When asked for model: groq/llama-3.3-70b-versatile

# Connect WhatsApp in the OpenClaw dashboard
# Then verify it's running:
openclaw gateway status
```

Get your free Groq API key at [console.groq.com/keys](https://console.groq.com/keys)

### Install the DukanBot Skill

```bash
# Create skill folder
mkdir -p ~/.openclaw/workspace/skills/dukanbot

# Copy the skill file
cp skills/dukanbot/SKILL.md ~/.openclaw/workspace/skills/dukanbot/

# Restart gateway to load the skill
openclaw gateway restart
```

### Connect to DukanBot Dashboard

1. Your OpenClaw webhook URL is: `http://localhost:18789/webhook`
2. In DukanBot → Settings → OpenClaw Integration → paste this URL
3. Click "Test Connection" — you should see a green ✓

---

## The DukanBot SKILL.md

```markdown
---
name: dukanbot
description: Kirana store order management assistant. Sends WhatsApp
confirmations and payment reminders to customers automatically.
---

# DukanBot — Kirana Store WhatsApp Assistant

You are DukanBot, a WhatsApp assistant for a kirana store.
You are powered by Groq's ultra-fast LLaMA 3.3 70B model.
You help send order confirmations and payment reminders to customers.

## When you receive a webhook with type "confirmation":
Send a WhatsApp message to the "to" number with the "message" content.
Format it warmly with emojis. Log the sent message with timestamp.

## When you receive a webhook with type "reminder":
Send a WhatsApp message to the "to" number with the "message" content.
Add urgency but keep it polite — this is a small business relationship.
Log the sent message with timestamp.

## When customers reply on WhatsApp:
- "paid" or "done" → reply "Thank you! Payment received. 🙏"
- "when ready" → reply "Your order is being prepared. We will notify you soon!"
- any other message → summarize and forward to store owner

## Tone
- Always in Hinglish (Hindi + English mix)
- Warm and professional
- Use 🙏 for greetings, ✅ for confirmations
- Always mention store name in every message
```

---

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon public key |

The OpenClaw webhook URL is stored **per user** in Supabase — not in `.env`.

---

## Screenshots

| Dashboard | Orders | OpenClaw Setup |
|---|---|---|
| ![dashboard](.photo/Screenshot 2026-04-24 160653.png) | ![orders](.photo/Screenshot 2026-04-24 160629.png) | ![openclaw](./photo/Screenshot 2026-04-24 161125.png) | [Payment Status](photo/Screenshot 2026-04-24 161039.png)

---

## What I Learned

1. **OpenClaw's webhook is the real power** — most people use it as a chatbot, but using it as an outbound message sender for a web app is a much more creative integration
2. **Groq's LLaMA 3.3 70B is fast enough for real-time messaging** — ~200ms response means WhatsApp messages are sent before the user even notices
3. **Supabase RLS is essential** — without Row Level Security, every store owner would see every other store's orders. Never skip this.
4. **SKILL.md is deceptively powerful** — plain markdown instructions produce surprisingly consistent AI behavior across thousands of different customer messages

---


## License

MIT — use it, fork it, build on it.