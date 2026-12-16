# Paisa Tracker: Expense Tracker Web Application

A full-stack web app to track income and expenses, see financial reports, and keep each user's data private behind a login. Built as Task 3 of the Auspify Technologies Full Stack Development Internship.

**Live demo:** <add your Vercel link>  
**API:** <add your Render link>

## Features
- Secure sign-up and login (passwords hashed with bcrypt, sessions via JWT)
- Add, edit and delete income and expense transactions
- Dashboard with balance, total income, total expenses and savings rate
- Spending-by-category donut chart and 6-month income vs expense bar chart
- Report period selector: this month, last 3 months, this year, all time
- Search and filter transactions, export the list as CSV
- Every user sees only their own data
- Responsive layout with light and dark mode

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React (Vite), Recharts, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |

## API endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | No | Create an account |
| POST | /api/auth/login | No | Log in, returns a token |
| GET | /api/auth/me | Yes | Current user |
| GET | /api/transactions?type=&search=&from=&to= | Yes | List your transactions |
| GET | /api/transactions/summary?from=&to= | Yes | Totals, category breakdown, last 6 months |
| POST | /api/transactions | Yes | Add a transaction |
| PUT | /api/transactions/:id | Yes | Update a transaction |
| DELETE | /api/transactions/:id | Yes | Delete a transaction |

## Run locally
```bash
# Backend
cd backend
npm install
cp .env.example .env   # add your MongoDB string and a JWT_SECRET
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Screenshots
See the `screenshots/` folder.

## Author
Sai Sanjay Patil
