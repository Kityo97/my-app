# my-app

This repository contains a small React client (`client/`) and a lightweight Express API (`server/`). The default local setup stores uploads on disk so you can try the flow without Azure SQL or AWS.

## Local development

1. Install dependencies
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. Start the API on port `1234`
   ```bash
   cd server
   npm start
   ```
3. In a new terminal, start the React dev server (uses the proxy to `localhost:1234`):
   ```bash
   cd client
   npm start
   ```
4. Open [http://localhost:3000](http://localhost:3000). If no `id` query param is supplied, the app falls back to the `local-demo` album. 

Uploads are stored under `server/uploads/<album-id>` and served at `/uploads/<album-id>/<file>`.
