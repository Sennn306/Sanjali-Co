---
name: sanjali-ui-design
description: Panduan desain UI/UX khusus untuk aplikasi Sanjali Co. agar tampil modern, hangat, taktil, ramah mahasiswa, dan tidak terlihat seperti template AI generik.
---

# Sanjali Co. — Design System & Anti-Generic UI Rules

## 1. Arah Estetika: Soft Tactile Bento

Bangun antarmuka bergaya "Soft Tactile / Playful Bento" — bersih, lega, hangat, dan menyenangkan dipakai mahasiswa setiap hari. Hindari tampilan dashboard korporat yang kaku atau flat.

## 2. Palet Warna (Gunakan Secara Disiplin)

- **Canvas / Background:** Warm Cream (`#FAF7F2`) dengan tekstur dot-grid sangat halus (`radial-gradient(#1B264F14 1px, transparent 1px)`, size `24px 24px`).
- **Surface / Card:** Pure White (`#FFFFFF`) dan Soft Lavender Tint (`#F4EEFF`) untuk kartu highlight.
- **Primary Accent:** Pastel Lavender (`#C8B6FF`) & Soft Lilac (`#E9D8FD`).
- **Ink / Primary Action:** Deep Navy (`#1B264F`) untuk teks utama, judul, border halus, dan tombol utama; hover state (`#2A3973`).
- **Secondary Text:** Muted Slate Navy (`#525D7A`).
- **Semantic Colors (Pastel-Muted, bukan neon):**
  - Pemasukan / Tercapai: Soft Mint (`#D8F3DC`) dengan teks `#1B4332`.
  - Pengeluaran / Peringatan: Soft Coral/Peach (`#FFE5E5`) dengan teks `#9B2226`.

## 3. Tipografi (Google Fonts)

- Import **Outfit** (weight 600, 700, 800) untuk heading, logo "Sanjali Co.", dan nominal uang.
- Import **DM Sans** (weight 400, 500, 700) untuk body text, label form, dan tombol.
- Wajib gunakan `font-variant-numeric: tabular-nums` pada semua nominal Rupiah dan persentase agar angka terlihat rapi dan profesional.

## 4. Kedalaman, Border & Micro-Interactions (Anti-Flat)

- **Card Styling:** `rounded-3xl` (24px), border `1.5px solid rgba(27, 38, 79, 0.12)`, dengan bayangan lembut berlapis atau _soft tactile offset shadow_ (`shadow-[0_6px_0_rgba(27,38,79,0.08)]`).
- **Primary Button (Tactile Press):** Latar Navy (`#1B264F`), teks putih, `rounded-2xl`, `border-2 border-[#1B264F]`, `shadow-[0_4px_0_#0F1630]`, saat `:active` turun `translate-y-[2px]` dengan shadow mengecil agar terasa responsif saat diklik.
- **Secondary Button:** Latar Lavender (`#E9D8FD`), teks Navy (`#1B264F`), hover ke `#D8C3FC`.
- **Animasi Halus:** Gunakan transisi CSS halus (`transition-all duration-200 ease-out`) pada hover kartu, perpindahan tab, dan pengisian progress bar.

## 5. Karakter Mascot ("Sali")

- Buat komponen SVG kustom yang rapi (bukan emoji mentah) berbentuk karakter celengan/dompet/kucing pastel lavender bergaya ilustrasi vektor modern dengan garis outline Navy (`#1B264F`, stroke 2.5px).
- Sediakan 3 variasi prop ekspresi: `wave` (Login & Home), `note` (Empty State & Form), `celebrate` (Halaman Thank You).

## 6. Aturan Larangan (Anti-AI Slop)

- DILARANG menggunakan gradasi ungu-biru neon standar (`from-purple-500 to-blue-500`).
- DILARANG menggunakan font Inter/Arial polos atau latar abu-abu kusam (`bg-gray-100`).
- DILARANG memadatkan terlalu banyak teks/angka dalam satu kartu; jaga padding kartu minimal `p-6` dan jarak antar elemen lega (`gap-5` atau `gap-6`).
- DILARANG memakai emoji sebagai pengganti ikon navigasi—gunakan `lucide-react` dengan `strokeWidth={2.2}` warna Navy.
