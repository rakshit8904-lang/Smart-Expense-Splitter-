# 💸 SplitSmart — Smart Expense Splitter

A full-stack expense splitting app with smart auto-categorization, greedy settlement optimization, real-time charts, and spending insights.

---

## 📁 Folder Structure

```
smart-expense-splitter/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/
│   │   ├── Group.js             # Group schema
│   │   └── Expense.js           # Expense schema + auto-categorization
│   ├── routes/
│   │   ├── groups.js            # POST/GET/PATCH/DELETE /groups
│   │   ├── expenses.js          # POST/GET/DELETE /expenses
│   │   └── balances.js          # GET /balances
│   ├── utils/
│   │   └── balanceEngine.js     # Balance calc + greedy settlements + insights
│   ├── server.js                # Express entry point
│   ├── seed.js                  # Sample data seeder
│   ├── vercel.json              # Vercel deployment config
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx          # Group management sidebar
    │   │   ├── AddExpenseModal.jsx  # Add expense form
    │   │   ├── CategoryBadge.jsx    # Category pill
    │   │   ├── EmptyState.jsx       # Empty state UI
    │   │   └── StatCard.jsx         # Dashboard stat card
    │   ├── context/
    │   │   └── AppContext.jsx       # Global state
    │   ├── pages/
    │   │   ├── Dashboard.jsx        # Charts + insights
    │   │   ├── ExpensesPage.jsx     # Expense list + add
    │   │   └── BalancesPage.jsx     # Settlements + balances
    │   ├── utils/
    │   │   └── api.js               # Axios API client
    │   ├── App.jsx                  # Root layout
    │   ├── index.jsx                # React entry
    │   └── index.css                # Tailwind + global styles
    ├── tailwind.config.js
    ├── vercel.json
    ├── .env.example
    └── package.json
```

---

## ⚙️ Environment Variables

### Backend `.env`
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-splitter?retryWrites=true&w=majority
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000
```

---

## 🌐 Live Demo

Frontend: https://smart-expense-splitter-zeta.vercel.app  
Backend: https://smart-expense-backend-u7nz.onrender.com

## 🚀 Local Setup (Step-by-Step)

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free tier works)

### 1. Clone & install

```bash
# Backend
cd smart-expense-splitter/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://cloud.atlas.mongodb.com) → Create free cluster
2. Create a database user (username + password)
3. Whitelist your IP (or use `0.0.0.0/0` for dev)
4. Copy the connection string → replace `<username>`, `<password>`

### 3. Set up env files

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI

# Frontend
cd ../frontend
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000 (default is fine for local)
```

### 4. Seed sample data (optional)

```bash
cd backend
node seed.js
```

This creates a **"Goa Trip 2024"** group with Alice, Bob, Charlie, Diana and 8 sample expenses.

### 5. Start servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev          # starts on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm start            # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🌐 API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/groups` | Create a group `{ name, members[] }` |
| `GET` | `/groups` | List all groups |
| `GET` | `/groups/:id` | Get group with expenses |
| `PATCH` | `/groups/:id/members` | Add/remove member `{ action: 'add'|'remove', member }` |
| `DELETE` | `/groups/:id` | Delete group + all expenses |
| `POST` | `/expenses` | Add expense |
| `GET` | `/expenses?groupId=xxx` | List expenses for group |
| `DELETE` | `/expenses/:id` | Delete expense |
| `GET` | `/balances?groupId=xxx` | Get balances, settlements, charts data, insights |

---

## 🧠 Smart Features

### Auto-Categorization
Description text is lowercased and matched against keyword patterns:
- **food** → pizza, burger, drink, coffee, restaurant, cafe…
- **travel** → uber, taxi, bus, train, flight, lyft, ola…
- **rent** → rent, hotel, airbnb, accommodation…
- **entertainment** → movie, netflix, spotify, concert, bar…
- **utilities** → electricity, water, internet, bill, gas…
- **others** → default fallback

### Greedy Settlement Algorithm
Given N members with positive/negative balances:
1. Sort creditors (positive) and debtors (negative) descending
2. Match largest creditor with largest debtor
3. Settle the minimum of both amounts
4. Advance pointer of whoever hit zero
5. Repeat → produces minimum number of transactions

Example: 4 people could need up to 6 transactions; greedy reduces to ≤3.

### Balance Formula
```
balance[person] = totalAmountPaid[person] - totalShareOwed[person]
```
- Positive → they're owed money
- Negative → they owe money
- Zero → settled

---

## ☁️ Deployment on Vercel

### Deploy Backend

```bash
cd backend
npm install -g vercel
vercel

# In Vercel dashboard, add Environment Variables:
# MONGODB_URI = your atlas connection string
# NODE_ENV = production
# FRONTEND_URL = https://your-frontend.vercel.app
```

### Deploy Frontend

```bash
cd frontend
vercel

# In Vercel dashboard, add Environment Variable:
# REACT_APP_API_URL = https://your-backend.vercel.app
```

> **Note**: After deploying the backend, update `REACT_APP_API_URL` in the frontend project settings and redeploy.

---

## 📊 Sample Data

After running `node seed.js`, you'll have:

**Group**: Goa Trip 2024  
**Members**: Alice, Bob, Charlie, Diana

| Description | Amount | Paid By | Category |
|-------------|--------|---------|----------|
| Pizza dinner at Baga | ₹1,200 | Alice | food |
| Uber to airport | ₹800 | Bob | travel |
| Hotel booking Airbnb | ₹5,000 | Charlie | rent |
| Bus to Calangute beach | ₹200 | Diana | travel |
| Netflix subscription | ₹500 | Alice | entertainment |
| Burger at Tito's | ₹960 | Bob | food |
| Coffee at Café Bodega | ₹480 | Charlie | food |
| Water and electricity bill | ₹600 | Diana | utilities |

**Total**: ₹9,740 → Greedy algorithm produces 3–4 settlement transactions.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Recharts |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas, Mongoose |
| HTTP | Axios |
| Notifications | react-hot-toast |
| Deployment | Vercel |

---

## 🎁 Bonus Features

- ✅ **Spending Insights** — "Most spent on food", "Top payer is Alice"
- ✅ **Top Spender highlight** in dashboard
- ✅ **Custom split** support (enter exact amounts per person)
- ✅ **Category filter** on expenses list
- ✅ **Full balance table** (paid / share / net)
- ✅ **Responsive design** — works on mobile
- ✅ **Member management** inline in sidebar (add/remove from group)
