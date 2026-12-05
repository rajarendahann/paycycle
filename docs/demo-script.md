# PAYCYCLE — Demo Script 3 Menit

Total ~180 detik. Rekam layar emulator (1080x2400, 30fps).

## 0:00–0:20 — Masalah & Hook
[Dashboard kosong, sebelum connect wallet]
VO: "Aku freelancer. Bayaranku datang dalam SOL, tapi tagihanku dalam rupiah.
Harga SOL naik-turun 10% sehari — berapa yang boleh aku belanjakan bulan ini?
PAYCYCLE menjawabnya."

## 0:20–0:40 — Connect Wallet
[Tap Connect Wallet → MWA sheet → approve → dashboard terisi]
VO: "Connect pakai Mobile Wallet Adapter — wallet di HP-ku, bukan custodial."

## 0:40–1:15 — Income + valuasi historis (fitur inti)
[Dashboard: Pendapatan 30 hari $X, progress pace anggaran]
Lalu [Riwayat]: scroll daftar pemasukan, tunjukkan "+0.5 SOL @$57.18 saat itu".
VO: "PAYCYCLE mendeteksi setiap pemasukan lewat RPC Solana, lalu menilainya
dengan harga CoinGecko saat diterima — bukan harga hari ini. Kalau SOL turun
sebulan lalu, pendapatan bulan itu tetap dihitung nilai aslinya."

## 1:15–1:50 — Kestabilan + alokasi
[Skor stabilitas + chart 8 minggu]
VO: "Skor kestabilan dari variasi pendapatan mingguan — tahu pola pendapatanku
stabil atau tidak, pakai data harga historis CoinGecko."
[Atur Alokasi: geser kebutuhan 60→55, tabungan naik; split bar bergerak]
VO: "Lalu atur pembagian kebutuhan, tabungan, pajak. Total harus 100%."

## 1:50–2:20 — Notifikasi anggaran
[Kembali ke dashboard; anggaran dibuat agresif agar pace merah → banner ⚠️ muncul]
[Push notification muncul di status bar]
VO: "Kalau pendapatan bulan ini tidak mengikuti pace anggaran, PAYCYCLE
mengirim notifikasi ke HP — sebelum kehabisan uang, bukan sesudahnya."

## 2:20–3:00 — Closing
[Dashboard penuh]
VO: "Bukan portfolio tracker — financial operating system untuk freelancer.
CoinGecko historical data membuatnya akurat, Solana membuatnya instan.
PAYCYCLE. Your crypto income. Your real-life stability."

### Production notes
- Notification: butuh trigger real — set budget tinggi sebelum rekam agar pace <70%.
- Riwayat butuh income nyata: airdrop faucet devnet ke account fake wallet, lalu
  kirim SOL masuk 2–3 kali dengan nominal berbeda (harga historis berbeda).
- Voice-over direkam terpisah (atau subtitle). Bisa juga tanpa VO: caption saja.
