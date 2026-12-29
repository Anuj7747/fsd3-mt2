# Campus Lost and Found Portal

A full-stack campus lost-and-found portal built for the MT2 practical exam. The React/Vite frontend and Express/MongoDB API are kept in separate `frontend/` and `backend/` folders. In production, Express also serves the built frontend so the app can be deployed as one Render web service.

## Requirements

- Node.js 20.19 or newer
- npm
- A MongoDB database (MongoDB Atlas is suitable for deployment)

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your MongoDB connection string.
2. Set `MONGODB_DB_NAME=CampusLostFoundDB` in `backend/.env`.
3. Copy `frontend/.env.example` to `frontend/.env` and enter your name and roll number for the footer.
4. In one terminal from the project root:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

5. In a second terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

6. Open the Vite URL printed in the frontend terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the backend at `http://localhost:5000`.

The backend waits for a successful MongoDB connection before starting. Its health endpoint is `http://localhost:5000/api/health`.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/items` | List reports; supports `itemName`, `reportType`, `category`, `status`, `page`, and `limit` query parameters |
| `POST` | `/api/items` | Create a Lost or Found report |
| `GET` | `/api/items/:id` | Get a report |
| `PUT` | `/api/items/:id` | Update a report, including its status |
| `DELETE` | `/api/items/:id` | Delete a report |
| `GET` | `/api/dashboard` | Get report totals by type and status |
| `GET` | `/api/health` | Check API and database readiness |

New reports start with status `Open`. Allowed report types are `Lost` and `Found`; categories are `Electronics`, `ID Card`, `Books`, `Bags`, `Accessories`, and `Other`; statuses are `Open`, `Claimed`, and `Returned`.

## Deploy to Render

The root `render.yaml` defines one Node web service. It builds the Vite app, starts the Express server, and has Express serve the frontend and API from the same origin.

1. Push this repository to GitHub.
2. Create a MongoDB Atlas cluster and a dedicated database user with only the permissions the app needs. In Atlas Network Access, allow the outbound IP ranges listed for the Render service; avoid `0.0.0.0/0` unless you knowingly accept access from any IP. Use a strong database password and never put the URI in GitHub.
3. In Atlas, copy the application connection string. Replace its username/password placeholders and URL-encode any special characters in the password.
4. In Render, choose **New → Blueprint**, connect the GitHub repository, and let Render read `render.yaml`.
5. When prompted, enter `MONGODB_URI`. The database name and student footer details are configured in `render.yaml` (`CampusLostFoundDB`, Anuj Kumar Kushwaha, roll number `2500320100243`).
6. Create the Blueprint. Wait for the build and deploy to finish, then open the Render service URL.
7. Verify `https://<your-render-service>.onrender.com/api/health` returns `{"status":"ok","database":"connected"}`. Submit a test report and check the dashboard.

If you change the student name or roll number later, update the corresponding Render environment variables and redeploy so Vite rebuilds the footer. Do not commit `.env` files, database credentials, or `node_modules`.

## Folder structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── render.yaml
└── README.md
```
