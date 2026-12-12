# Toocki Bangladesh

E-commerce storefront, admin dashboard and API for the Toocki Bangladesh test store.

## Apps

- `frontend/`: Next.js storefront
- `admin/`: Next.js administration panel
- `backend/`: Express API with MongoDB and a Vercel serverless entry at `api/index.ts`

## Local development

Install dependencies in each app directory. Copy each `.env.example` to its local env file and configure the API URL. Run the backend on port 5000, then run the frontend and admin apps on their respective development ports.

The bundled Toocki products in `frontend/src/constants/catalog-2026.ts` and downloaded images are development previews with sample prices and stock. They are not production inventory and are not inserted into MongoDB.

## Vercel deployment outline

Deploy each app as a separate Vercel project using its directory as the Root Directory:

1. `backend/` for the API. Configure the backend variables from `backend/.env.example`, including your private `MONGODB_URI`, a generated `JWT_SECRET`, production CORS origins, and required service credentials.
2. `frontend/` for the storefront. Set `NEXT_PUBLIC_API_URL` to the deployed API origin ending in `/api`.
3. `admin/` for the admin dashboard. Set its `NEXT_PUBLIC_API_URL` to the same deployed API.

Never commit `.env` files or place backend secrets in either Next.js app. The frontend and admin API URL variables are public build-time settings. After changing them, redeploy the relevant Vercel project.