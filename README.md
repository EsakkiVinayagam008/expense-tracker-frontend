# expense-tracker-frontend

React + Vite frontend for **VaultLedger** — a personal expense tracker with interactive charts and a Dark Vault UI.

## Tech Stack
- React 18 & React Router
- Vite
- Axios
- Recharts
- Lucide React Icons

## Setup

1. Install dependencies:
   ```powershell
   npm install
   ```

2. Configure environment variables:
   ```powershell
   Copy-Item .env.example .env
   ```
   Update `VITE_API_BASE_URL` in `.env` to point to your backend API URL.

3. Start the development server:
   ```powershell
   npm run dev
   ```

4. Build for production:
   ```powershell
   npm run build
   ```
