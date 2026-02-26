# WINRDP Fintech Creator Payments Platform

Production-structured fintech SaaS backend for creator payment infrastructure.

## Stack
- Node.js + Express (modular)
- PostgreSQL + Prisma
- Redis + BullMQ workers
- JWT auth (access/refresh)
- bcrypt password hashing
- Zod validation
- EJS for dynamic hosted landing pages

## Core Architecture Rules Implemented
- Webhook-driven payment confirmation (frontend not trusted)
- Gateway signature verification before processing
- Idempotency key for webhook processing
- Raw webhook payload persistence
- Atomic database transactions for financial flows
- Ledger-based balances (`ledger_entries` source of truth)
- 40% rolling reserve hold with 7-day release job
- KYC-gated withdrawals

## Key Modules
- `src/services/gateways/razorpay.js` gateway adapter
- `src/services/paymentService.js` payment + ledger booking
- `src/services/ledgerService.js` derived balances only
- `src/services/payoutService.js` withdrawal flow
- `src/services/riskService.js` risk flag generation
- `src/controllers/adminController.js` admin control panel API
- `src/routes/landingRoutes.js` hosted course pages `/:username/:slug`

## Run
```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run dev
```
