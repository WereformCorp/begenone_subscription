# begenone_subscription

Subscription and payments microservice for **BEGENONE**, a video social network built by WereformCorp. It handles pricing plans, Stripe checkout and Stripe webhooks, and keeps each user's subscription state in sync.

Part of a larger system. See [architectural-diagrams](https://github.com/WereformCorp/architectural-diagrams) for how it connects to the auth, user and channel services.

## What it does

- Lists pricing plans and creates subscriptions
- Creates a Stripe Checkout session for a chosen plan (authenticated users only)
- Receives Stripe webhooks, verifies the `stripe-signature` against the raw request body, and rejects anything that fails
- On a successful payment, updates the user's subscription, pricing and subscription history in MongoDB
- On cancellation, marks the subscription inactive and turns off auto-renew
- Logs events with Winston

## API

Base path: `/api/v1/pricings`

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | List pricing plans |
| POST | `/` | Create a subscription |
| POST | `/:pricingID/checkout` | Start a Stripe Checkout session (requires login) |
| GET | `/subscriptions` | List subscriptions |
| GET | `/subscriptions/:id` | Get one subscription |

## Stack

Node.js 20, Express, Mongoose (MongoDB), Stripe, Winston, Docker, GitHub Actions

## Run it

```bash
npm install
# create a .env file with the values below
npm start
```

Environment variables (names only, never commit real values):

- `PORT`, `NODE_ENV`
- `MONGODB_URI` or `DATABASE_URI`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `SUCCESS_URL`, `CANCEL_URL` (plus `DEV_` and `PROD_` variants)
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, `EMAIL_FROM`

Use a Stripe **test** key (`sk_test_...`) locally. A live key will not match test checkout sessions.

## Deploy

A GitHub Actions workflow builds the Docker image and pushes it to Docker Hub when a commit message to `main` contains `[build]`. In production the service runs as its own container on AWS ECS Fargate.

## Status

Built and run as part of BEGENONE. The project is on hold and this repo is no longer maintained.

Author: [Areesh Alam](https://github.com/areeshalam)
