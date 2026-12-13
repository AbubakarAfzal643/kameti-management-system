<div align="center">
  <img src="assets/kameti-hero.svg" alt="Kameti Management System — a futuristic finance dashboard for managing contributions and payouts" width="100%">

  <br>

  <strong>A clear, reliable register for every contribution and payout.</strong>

  <br><br>

  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-UI-61DAFB?style=for-the-badge&logo=react&logoColor=101827" alt="React"></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-Frontend-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"></a>
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express-API-FFFFFF?style=for-the-badge&logo=express&logoColor=101827" alt="Express"></a>
  <a href="https://www.mongodb.com/atlas"><img src="https://img.shields.io/badge/MongoDB-Data-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas"></a>

  <br><br>

  <a href="#-what-it-does">Explore features</a> &nbsp;·&nbsp;
  <a href="#-get-started">Get started</a> &nbsp;·&nbsp;
  <a href="#-api-at-a-glance">API</a>
</div>

<br>

> [!WARNING]
> **Private environment only.** There is no login or access control. Anyone who can open the website can read and change financial records. Do not expose it to the public internet.

## ✦ What it does

Designed for one equal-contribution Kameti of approximately 10–15 members in Pakistan. Keep member details, monthly contributions, payout turns, and their shared history in one place.

| ◈ Configure | ◉ Coordinate | ◌ Keep track |
| --- | --- | --- |
| Set contribution amounts, dates, and payout options. | Manage members and assign turns, including a saved randomized draw. | Record payments and payouts, review the combined ledger, and export CSV. |

### The flow

`01  Configure` → `02  Add members` → `03  Set payout turns` → `04  Activate` → `05  Track contributions` → `06  Review history`

Activation generates the monthly contribution and payout rows, then locks schedule settings so existing records are not rewritten. Marking a payout complete updates the register; it does **not** move money between bank accounts.

<details>
  <summary><strong>See the typical workflow</strong></summary>

1. **Settings** — name the Kameti, set member count (2–15), monthly contribution, start date, due day, first payout date, and payout method.
2. **Members** — add participants. Member numbers must be unique.
3. **Payout schedule** — assign turns to members, or run a randomized draw. The result is saved on the server and is not silently rerun.
4. **Activate** — generate monthly contribution and payout rows. Schedule fields lock after activation.
5. **Contributions** — record or correct payments with a confirmation step. Statuses: pending, paid, overdue, and partially paid.
6. **Payouts** — mark a turn completed in the register.
7. **History** — search recorded contributions and completed payouts, then export the same data as CSV.

</details>

## ⌘ Get started

### 1. Connect MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with username/password authentication and save the password.
3. Under **Network Access**, allow your current IP address (or a tight IP list). Avoid `0.0.0.0/0` unless you fully understand the risk.
4. Select **Connect** → **Drivers** and copy the connection string.
5. Replace the password placeholder and add a database name, for example:

   ```text
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/kameti?retryWrites=true&w=majority
   ```

6. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`:

   ```dotenv
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   FRONTEND_URL=http://localhost:5173
   ```

Optional frontend override (`client/.env`):

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Vite already proxies `/api` to port 5000 locally, so the frontend override is optional.

### 2. Install and run

Start the backend and frontend in **separate terminals**:

**Backend**

```bash
cd server
npm install
npm run dev
```

**Frontend**

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 3. Optional commands

Load 12 sample members and a few recorded payments:

```bash
cd server
npm run seed
```

Run utility tests (no database required):

```bash
cd server
npm test
```

Apply the requested 11-member Kameti update. This removes Muhammad Hammad - 4 and his linked financial records, removes the unused 12th installment, and updates scheduled payouts. Make sure MongoDB is reachable before running it:

```bash
cd server
npm run migrate:remove-last-member
```

If this machine cannot resolve MongoDB SRV records, set `MONGODB_DNS_OVERRIDES` to a JSON object mapping each shard hostname to its current IP address for that command. The override is only used by the migration and does not replace the Atlas credentials.

Build the frontend for production:

```bash
cd client
npm run build
```

## ◇ Money, made clear

Money is stored as integer paisa (100 paisa = 1 PKR) and displayed as `Rs. 100,000`.

**Expected monthly collection** = monthly contribution × number of members

This estimate assumes every required contribution is received in full.

## ⌘ API at a glance

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/dashboard` | Live totals and upcoming items |
| `GET` / `PUT` | `/api/kameti` | Read or update the single Kameti |
| `POST` | `/api/kameti/activate` | Lock configuration and generate schedules |
| `GET` / `POST` | `/api/members` | List or add members |
| `PUT` / `DELETE` | `/api/members/:id` | Edit or remove members (draft only) |
| `POST` | `/api/members/random-draw` | Save a shuffled payout order |
| `GET` | `/api/contributions` | Filter installment records |
| `POST` | `/api/contributions/:id/pay` | Record a payment |
| `GET` | `/api/payouts` | View the payout timeline |
| `POST` | `/api/payouts/:id/complete` | Mark a payout completed |

## ◈ Built with

- **Frontend:** React, Vite, Tailwind CSS, Lucide icons
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas via Mongoose

```text
client/   React dashboard
server/   Express API, models, and seed script
```

## ⟡ Intentionally out of scope

Authentication, multiple Kametis, member apps, invitations, SMS, WhatsApp, payment gateways, auction Kametis, and subscriptions.

<br>

<div align="center">
  <sub>Built for clear records and calmer Kameti management.</sub>
</div>
