# PAYCYCLE — Submission Draft (Long Tail: Seeker Mobile Apps with Coingecko Data)

## One-liner
PAYCYCLE mengubah pemasukan wallet Solana jadi perencanaan kehidupan: deteksi income,
valuasi historis CoinGecko saat diterima, alokasi kebutuhan/tabungan/pajak, skor
kestabilan pendapatan, dan notifikasi saat anggaran bulanan terancam.

**Tagline:** Your crypto income. Your real-life stability.

## Judging criteria mapping

### Usefulness (masalah nyata untuk user spesifik)
Freelancer/remote worker yang dibayar dalam SOL tapi bertanggung jawab atas kebutuhan
hidup dalam fiat. Portfolio tracker menunjukkan kekayaan; PAYCYCLE menjawab:
"berapa yang boleh aku habiskan bulan ini?" — nilai pendapatan dihitung dengan harga
historis saat pemasukan diterima, bukan harga hari ini, sehingga rencana bulanan tetap
akurat saat SOL berayun 10%+.

### Coingecko data at work (data = inti produk)
1. `/coins/solana/market_chart/range` — nilai historis setiap income event pada waktu
   penerimaan (fitur pembeda utama).
2. `/simple/price` (USD + IDR) — harga live untuk konteks dashboard.
3. `/coins/solana/market_chart` — tren 30 hari di balik skor stabilitas.
Semua via proxy `paycycle-proxy.tidyrobin40.workers.dev` — API key TIDAK pernah masuk
APK (diekstrak = diskualifikasi; kita amankan sejak desain). Attribution tampil di UI.

### Execution (end to end)
APK release ter-sign: paycycle-v0.1.0.apk (GitHub Releases). Install → Connect Wallet
(MWA) → income otomatis terdeteksi dari RPC → dashboard hidup dengan data nyata devnet/
mainnet. Cluster switchable di Settings.

### Solana integration
- Mobile Wallet Adapter (template resmi `expo-kit-wallet`, `npx solana-mobile@latest create`)
- RPC `getSignaturesForAddress` + `getTransaction` → income detection (net balance delta)
- Sign/connect/sign-and-send via wallet app di perangkat (Seeker Wallet dkk.)

### Design & demo
Dashboard: pendapatan 30 hari, progress pace anggaran, skor kestabilan + chart mingguan,
split alokasi visual. Demo 3 menit (lihat demo-script.md).

### Bonus Seeker
- `use-has-seeker-genesis-token` dari template sudah terintegrasi (SKR Genesis check)
- Siap dApp Store: package `app.paycycle.mobile`, APK release, splash/icon template resmi

## Checklist submission (syarat listing)
- [x] Scaffold dari template resmi
- [x] Native Android (Expo + React Native, bukan wrapped web)
- [x] Wallet flow: MWA connect + sign
- [x] CoinGecko di core + attribution + key via proxy
- [x] Deployed: devnet (cluster switcher) — mainnet RPC juga didukung
- [x] README: setup, .env.example, How CoinGecko is used, How Solana is used
- [ ] 2–4 screenshots/GIF (dari emulator demo)
- [x] "Built from 1 Dec" statement (project baru, dibuat khusus untuk hackathon ini)
- [ ] Submit di Superteam Earn (kamu, manual)

## Links
- Repo: https://github.com/rajarendahann/paycycle
- APK: https://github.com/rajarendahann/paycycle/releases/download/v0.1.0/paycycle-v0.1.0.apk
- Proxy: https://paycycle-proxy.tidyrobin40.workers.dev (source: backend/worker.js di repo)
