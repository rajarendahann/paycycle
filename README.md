# PAYCYCLE — Your crypto income. Your real-life stability.

PAYCYCLE is a **financial operating system for freelancers paid in crypto**. Not another
portfolio tracker: PAYCYCLE turns Solana wallet income into real-life planning.

- Detects wallet income automatically (incoming SOL transfers)
- Values every payment at the moment it was received (CoinGecko historical prices)
- Splits income into needs / savings / tax buckets (kebutuhan, tabungan, pajak)
- Measures income stability (0–100 score from weekly variance)
- Sends a phone notification when the monthly budget is at risk

Tagline: **Your crypto income. Your real-life stability.**

## How CoinGecko API is used

CoinGecko data is the core of the product, not a decoration:

1. **Historical prices** (`/coins/{id}/market_chart/range`) — every detected income event
   is valued in USD at the exact receipt time, so monthly income reflects what the money
   was worth when you earned it (crucial when SOL swings 10% in a day).
2. **Simple price** (`/simple/price`) — live SOL/USD & IDR for the dashboard.
3. **Market chart** (`/coins/{id}/market_chart`) — 30-day trend behind the stability score.

All CoinGecko calls are attributed in the UI ("Market data by CoinGecko").

**Key safety:** no API key ships inside the APK. The app calls a tiny proxy
(`backend/server.js`) that injects the key server-side.

## How Solana is used

- **Wallet connection & signing** via Mobile Wallet Adapter (`@wallet-ui/react-native-kit`,
  wired by the official `expo-kit-wallet` template from `npx solana-mobile@latest create`).
- **RPC data**: `getSignaturesForAddress` + `getTransaction` detect incoming SOL transfers
  and turn them into income events (net balance delta per transaction).
- Works against **devnet and mainnet** (cluster switcher in Settings).
- Built from the official `expo-kit-wallet` template; the sign/connect flow runs through
  the wallet app (Seeker Wallet / MWA-compatible wallets).

## Project structure

```
src/features/paycycle/
  data-access/
    cg-proxy.ts          CoinGecko client (via proxy)
    income.ts            income detection from Solana RPC
    valuation.ts         historical valuation + budget check
    allocation-store.ts  needs/savings/tax rules (MMKV)
    stability.ts         income stability score
    notifications.ts     budget-threat push notifications
  paycycle-feature-dashboard.tsx
  paycycle-feature-history.tsx
  paycycle-feature-allocation.tsx
backend/server.js        zero-dependency CoinGecko key proxy
```

## Setup

Requirements: Node 22+, JDK 17, Android SDK (or use `npx expo run:android` after prebuild).

```bash
npm install
# 1. start the CoinGecko proxy with YOUR key (never committed):
CG_API_KEY=your_key node backend/server.js   # :8787
# 2. point the app at it:
#    app.json → extra.cgProxyUrl = "https://<your-proxy-host>"  (or rebuild)
npm run android        # dev build
./android/gradlew assembleRelease   # release APK
```

`backend/.env.example` documents the proxy env vars. No keys are committed.

## Screens

- **PAYCYCLE (dashboard)** — 30-day income value at receipt, stability score, allocation
  breakdown, budget-risk banner + push notification.
- **Riwayat** — each incoming transfer with the SOL amount, receipt date, historical price
  and USD value.
- **Atur Alokasi** — needs/savings/tax split (must total 100%) and monthly budget target.

## Built during the Long Tail hackathon

This project was built from 1 December 2026 specifically for the Long Tail:
Seeker Mobile Apps with Coingecko Data track. It is a new project, not an existing one.
