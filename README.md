# LifeNest — Your Life. Your Home. One Place.

A full-stack college DBMS project: **React + Vite** frontend, **Flask** REST API, **MySQL** database.
Three modules — **Daily Organizer** (tasks, notes, reminders), **Household Inventory** (stock, expiry, shopping list)
and **Household Maintenance** (appliances, service history, warranty alerts) — behind a secure login.

```
LifeNest/
├── backend/    Flask API (app.py, routes/, utils/, tests/)
├── frontend/   React app (src/components, pages, services, styles)
├── database/   schema.sql  +  demo_data.sql (optional)
├── setup.bat · start-all.bat · start-backend.bat · start-frontend.bat
└── README.md
```

## 1. Install the tools (once)
| Tool | Check in Command Prompt |
|---|---|
| Python 3.10+ (tick **Add Python to PATH**) | `python --version` |
| Node.js 18+ (20 LTS recommended) | `node --version` and `npm --version` |
| MySQL Server 8 + MySQL Workbench | open Workbench and connect to *Local instance* |
| Visual Studio Code | — |

## 2. Open the project in VS Code
1. Unzip so you have a folder named `LifeNest`.
2. VS Code → **File → Open Folder…** → choose `LifeNest`.
3. Open a terminal: **Terminal → New Terminal** (Command Prompt is easiest: click the ▾ next to `+` and pick *Command Prompt*).

## 3. Create the database (MySQL Workbench)
1. Open Workbench → click your local connection → enter your MySQL root password.
2. **File → Open SQL Script…** → select `LifeNest\database\schema.sql`.
3. Click the **lightning bolt** ⚡ (Execute). You should see 9 tables created in `lifenest_db`.
4. *(Optional)* open `database\demo_data.sql` and execute it. It adds a demo account: **demo@lifenest.com / Demo@1234** with sample tasks, stock and appliances.

## 4. Install and configure (once)
In the VS Code terminal, from the `LifeNest` folder:
```
setup.bat
```
It creates a Python virtual environment, installs the packages, runs `npm install`, and asks for your MySQL user and password to create `backend\.env` (with a random `SECRET_KEY`).

<details><summary>Prefer manual steps?</summary>

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env        (then edit .env: set DB_PASSWORD and a long random SECRET_KEY)
cd ..\frontend
npm install
```
Generate a secret: `python -c "import secrets; print(secrets.token_hex(32))"`
</details>

## 5. Run it
**Easiest:** `start-all.bat` (opens two windows and the browser).

**Two-terminal way:**
| Terminal 1 — backend | Terminal 2 — frontend |
|---|---|
| `cd backend` · `venv\Scripts\activate` · `python app.py` | `cd frontend` · `npm run dev` |
| → http://127.0.0.1:5000 | → http://localhost:5173 |

Open **http://localhost:5173**, click *Create an account* (or log in with the demo user).
Check the API at http://127.0.0.1:5000/api/health — it should say `"database": "connected"`.

## 6. Testing
* **API test (32 checks):** with MySQL running and `.env` set → `cd backend` → `venv\Scripts\activate` → `python tests\smoke_test.py`.
  It covers register/login/logout, validation, every module's CRUD, dashboard counts, cascade delete, SQL-injection text and **user isolation** (user B cannot read/edit/delete user A's data).
* **Frontend build:** `cd frontend` → `npm run build`.
* **Manual checklist:** register → add a task (pick a priority) → tick it → delete it (confirmation appears) → add a product with quantity below minimum (low-stock alert appears on the dashboard) → add an appliance and a service record with a past "next service" date (overdue alert) → Settings → change display/effects → logout.

## 7. How it works (for your viva)
* **Auth:** passwords are hashed with Werkzeug (`generate_password_hash`); login stores only `user_id` in a signed, HTTP-only session cookie. Every protected route uses `@login_required`.
* **Data isolation:** every SQL query includes `WHERE user_id = <logged-in user>`; foreign keys (appliance → maintenance) are checked to belong to the same user.
* **SQL safety:** all queries are parameterised (`%s`), so SQL injection text is stored as plain text.
* **CRUD factory:** `backend/utils/crud.py` builds list/create/update/delete routes from a field list; `frontend/src/components/CrudPage.jsx` is the matching generic screen. Each module page only describes its fields and card layout.
* **Database:** 9 tables, primary/foreign keys, `ON DELETE CASCADE`, indexes on `(user_id, …)`, `created_at/updated_at` timestamps. The dashboard numbers are live SQL `COUNT` queries; maintenance alerts use only each appliance's latest service record.
* **Vite proxy:** the browser talks to `localhost:5173/api/...`, which Vite forwards to Flask — so cookies work without CORS issues.
* **Design components:** `ParticleText` (login + dashboard), `SideRays` (WebGL light, CSS fallback if WebGL is missing), `JellyRadio` (module views, filters, priority, display settings) and the six-layer **Aurora Borealis** (base colour on `<body>`, decorative layers `pointer-events: none`). In *Settings* you can switch effects to "Aurora only" or "Minimal".

## 8. Troubleshooting
| Problem | Fix |
|---|---|
| `python` / `npm` not recognised | Reinstall and tick *Add to PATH*; reopen VS Code. |
| `SECRET_KEY is missing` | Run `python make_env.py` inside `backend`. |
| `Access denied for user 'root'` / "Database error" | Wrong `DB_PASSWORD` in `backend\.env`; fix it and restart Flask. |
| `Unknown database 'lifenest_db'` | Run `schema.sql` (step 3). |
| Page says *Cannot reach the server* | Flask isn't running — start the backend; check http://127.0.0.1:5000/api/health. |
| `Port 5173 is in use` | Close the other Vite window (the port is fixed so the proxy/CORS stay valid). |
| `cryptography` / `caching_sha2_password` error | `pip install cryptography` (already in requirements.txt). |
| Particle text looks blurry/slow | Settings → Background effects → *Aurora only* or *Minimal*; or lower `density` in `AuthLayout.jsx`. |
| Change currency (₹) | `fmtMoney` in `frontend/src/utils/dates.js`. |
| PowerShell blocks `venv\Scripts\activate` | Use Command Prompt, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
