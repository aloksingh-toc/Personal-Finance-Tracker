# 💰 FinTrack — Personal Finance Tracker

A full-stack personal finance tracker that helps you manage income, expenses, categories, and monthly budgets — with visual charts and a clean modern UI.

---

## 🚀 Live Demo

> Coming soon — deploy on Render (backend) + Vercel (frontend)

---

## 📸 Screenshots

| Login | Dashboard | Transactions |
|-------|-----------|--------------|
| Dark glassmorphism login | Charts + recent transactions | Filter, search, CRUD |

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, secure sessions (7-day token)
- 📊 **Dashboard** — Income vs Expense bar chart (6 months), spending pie chart, stat cards
- 💸 **Transactions** — Add, edit, delete transactions with category, date, and notes
- 🗂️ **Categories** — Custom icon + color categories for income and expense
- 🎯 **Budgets** — Set monthly limits per category, track usage with progress bars
- 🔔 **Over-budget alerts** — Visual warnings when you exceed 80% or 100% of budget
- 📱 **Responsive** — Works on desktop and mobile

---

## 🛠️ Tech Stack

### Frontend
| Tech | Purpose |
|------|---------|
| **React 18** | UI framework |
| **Vite** | Build tool & dev server |
| **Tailwind CSS** | Utility-first styling |
| **Recharts** | Charts (bar, pie, area) |
| **React Router v6** | Client-side routing |
| **Axios** | API requests |
| **Lucide React** | Icons |
| **React Hot Toast** | Notifications |

### Backend
| Tech | Purpose |
|------|---------|
| **Node.js + Express** | REST API server |
| **Prisma ORM** | Database access layer |
| **SQLite** | Embedded database (via better-sqlite3) |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **CORS** | Cross-origin resource sharing |

---

## 📁 Project Structure

```
fintrack/
├── backend/                  # Express REST API
│   ├── prisma/
│   │   ├── schema.prisma     # DB schema (User, Transaction, Category, Budget)
│   │   └── migrations/       # SQL migration history
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js       # JWT verification middleware
│   │   ├── routes/
│   │   │   ├── auth.js       # POST /register, POST /login, GET /me
│   │   │   ├── transactions.js
│   │   │   ├── categories.js
│   │   │   └── budgets.js
│   │   ├── prisma.js         # Prisma client singleton
│   │   └── index.js          # Express app entry point
│   ├── .env.example          # Environment variable template
│   └── package.json
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js      # Axios instance with auth interceptor
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   └── Layout.jsx    # Sidebar + mobile nav
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Categories.jsx
│   │   │   └── Budgets.jsx
│   │   ├── App.jsx           # Routes + auth guards
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
├── package.json              # Root convenience scripts
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Clone the repository

```bash
git clone https://github.com/your-username/fintrack.git
cd fintrack
```

### 2. Setup the Backend

```bash
cd backend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
# Edit .env and set a strong JWT_SECRET

# Run database migrations
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate

# Start the backend server (port 5000)
npm run dev
```

### 3. Setup the Frontend

```bash
# Open a new terminal
cd frontend

# Install dependencies
npm install

# Start the dev server (port 5173)
npm run dev
```

### 4. Open in Browser

```
http://localhost:5173
```

Register a new account — 8 default categories are created automatically.

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (auth required) |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List transactions (filter: month, year, type) |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/transactions/summary` | Monthly income/expense/balance summary |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List user's categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets` | List budgets with spent amount |
| POST | `/api/budgets` | Create or update budget |
| DELETE | `/api/budgets/:id` | Delete budget |

---

## 🔒 Security

- Passwords hashed with **bcrypt** (salt rounds: 10)
- Auth via **JWT** (7-day expiry)
- All data endpoints require a valid Bearer token
- **IDOR protection** — users can only access their own data
- **Input validation** — amount, type, month/year validated server-side
- CORS restricted to `CLIENT_ORIGIN` env variable

---

## 🗃️ Database Schema

```prisma
model User {
  id           Int           @id @default(autoincrement())
  name         String
  email        String        @unique
  password     String        # bcrypt hashed
  transactions Transaction[]
  categories   Category[]
  budgets      Budget[]
}

model Transaction {
  id         Int      @id @default(autoincrement())
  title      String
  amount     Float
  type       String   # "income" | "expense"
  date       DateTime
  note       String?
  userId     Int
  categoryId Int
}

model Category {
  id   Int    @id @default(autoincrement())
  name String
  type String  # "income" | "expense"
  icon String
  color String
  userId Int
}

model Budget {
  id         Int @id @default(autoincrement())
  amount     Float
  month      Int
  year       Int
  userId     Int
  categoryId Int
  @@unique([userId, categoryId, month, year])
}
```

---

## 🤝 Contributing

1. Fork the repo
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

Licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE).

---

## 👤 Author

**Alok Singh**
- GitHub: [@aloksingh](https://github.com/aloksingh)
- LinkedIn: [Alok Singh](https://linkedin.com/in/aloksingh)
