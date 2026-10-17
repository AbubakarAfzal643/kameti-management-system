# Kameti Management System

A simple register for **one** equal-contribution Kameti of about 10–15 members in Pakistan. It tracks members, monthly contributions, payout turns, and a combined history. There is no login and no payment gateway.

**Use this only in a trusted, private environment.** Anyone who can open the website can read and change financial records. Do not deploy it on the public internet without access control.

## Stack

- Frontend: React, Vite, Tailwind CSS, Lucide icons
- Backend: Node.js, Express
- Database: MongoDB Atlas via Mongoose

## Folder structure

```
client/   React dashboard
server/   Express API, models, and seed script
```

## MongoDB Atlas setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user (Username / Password authentication) and save the password.
3. Under **Network Access**, allow your current IP address (or a tight IP list). Do not use `0.0.0.0/0` unless you fully understand the risk.
4. Click **Connect** → **Drivers** and copy the connection string.
5. Replace the password placeholder and add a database name, for example:

```
mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/kameti?retryWrites=true&w=majority
```

6. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to that string.

```
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
FRONTEND_URL=http://localhost:5173
```

Optional frontend override (`client/.env`):

```
VITE_API_URL=http://localhost:5000/api
```

Local Vite already proxies `/api` to port 5000, so `client/.env` is optional.

## Install and run

Use two terminals.

```bash
cd server
npm install
npm run dev
```

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Load 12 sample members and a few recorded payments:

```bash
cd server
npm run seed
```

Utility tests (no database required):

```bash
cd server
npm test
```

Production-style frontend build:

```bash
cd client
npm run build
```

## Typical workflow

1. **Settings** — name the Kameti, set member count (2–15), monthly contribution, start date, due day, first payout date, and payout method.
2. **Members** — add participants. Member numbers must be unique.
3. **Payout schedule** — assign turns on each member, or run a **randomized draw** (saved on the server; not silently rerun).
4. **Activate** — generates monthly contribution rows and payout rows. Schedule fields then lock so paid records are not rewritten.
5. **Contributions** — record or correct payments with a confirmation step. Statuses: pending, paid, overdue, partially paid.
6. **Payouts** — mark a turn completed in the register. This does **not** move money between bank accounts.
7. **History** — search recorded contributions and completed payouts, and export the same data as CSV.

Money is stored as integer paisa (1 PKR = 100 paisa) and shown as `Rs. 100,000`.

Expected monthly collection:

`Monthly contribution × number of members`

That figure assumes every required contribution is received in full.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/dashboard` | Live totals and upcoming items |
| GET/PUT | `/api/kameti` | Read or update the single Kameti |
| POST | `/api/kameti/activate` | Lock config and generate schedules |
| GET/POST | `/api/members` | List or add members |
| PUT/DELETE | `/api/members/:id` | Edit or remove (draft only) |
| POST | `/api/members/random-draw` | Persist a shuffled payout order |
| GET | `/api/contributions` | Filterable installment list |
| POST | `/api/contributions/:id/pay` | Record a payment |
| GET | `/api/payouts` | Payout timeline |
| POST | `/api/payouts/:id/complete` | Mark payout completed |
| GET | `/api/history` | Combined ledger |
| GET | `/api/history/export.csv` | CSV export |

## Out of scope

Authentication, multiple Kametis, member apps, invitations, SMS, WhatsApp, payment gateways, auction Kametis, and subscriptions are intentionally not included.
