# GAME_FLOW_BLUEPRINT.md — Cetak Biru Flow Jangka Panjang (`Anak Kos Survival Simulator` → `Juragan Kos Mewah`)

> **Status dokumen**: Blueprint Resmi / North Star Arsitektur & Gameplay (Baseline codebase: `v20.4.0`)
> **Tujuan**: Menjadi satu sumber acuan jangka panjang supaya seluruh pengembangan fitur baru (Zone 3–5+, Ekonomi Tunai vs Bank/QRIS, Sistem Juragan Kos, Supir Angkot, Balap Drag Resmi, dan migrasi seluruh interior ke 3D) tetap kohesif, terukur, ringan di Android, dan tidak menjadi *spaghetti code*.

---

## 1. Visi Inti (North Star)

- **Kalimat Identitas**: *Dari Anak Kos pas-pasan menjadi Juragan Kos Mewah & Bos Jalan Melati.*
- **Prinsip Hybrid Dunia**:
  - **Jalan / Eksterior = 2D Side-Scrolling Horizontal** — super ringan, mudah dipanjangkan ke kanan tanpa batas (`Zone 0` → `Zone 5+`), mulus di Web & Android landscape.
  - **Bangunan / Interior = Full 3D Rooms (bertahap)** — setiap bangunan besar pada akhirnya memiliki ruangan 3D yang bisa dimasuki langsung seperti Kamar Kos 3D saat ini, menggunakan **1 `WebGLRenderer`** dengan pola *load-on-enter & dispose-on-exit* agar RAM HP 3–4 GB tetap aman.
- **Prinsip Konektivitas**: Tidak boleh ada fitur yang berdiri sendiri sebagai "tempelan". Setiap bangunan, kendaraan, mata uang, dan karier harus menjadi **syarat, penguat, atau konsekuensi** bagi sistem lainnya.

---

## 2. Macro Game Flow (4 Babak Progresi)

Sejak **Hari ke-1**, pemain harus bisa melihat **tujuan jangka pendek** (*bayar sewa minggu ini*) sekaligus **tujuan jangka panjang** (*beli Kos Melati 04 & bangun Kos Mewah*).

```mermaid
flowchart LR
    A["Babak 1: Penyewa Kos<br/>(Hari 1-7)<br/>Survive, Kerja PC, BeAT Drag"] --> B["Babak 2: Naik Kelas<br/>(Hari 8-21)<br/>Bank, SKCK, KosCar, Angkot, Relasi"]
    B --> C["Babak 3: Juragan Kos<br/>(Beli Kos Melati 04)<br/>Renovasi, Sewain Kamar, Tagih Sewa"]
    C --> D["Babak 4: Bos Jalan Melati<br/>(Endgame & Sandbox)<br/>Kos Mewah Cabang 2, Usaha, Supercar"]
```

### Babak 1 — Penyewa Kos *(Tahap Demo Saat Ini)*
- **Fantasi**: Bertahan hidup di kamar kos pas-pasan sambil mulai mengenal Jalan Melati.
- **Fokus**: Kelola lapar, energi, mood, token listrik kWh, kuota makan MBG gratis, kerja freelance `KosWork`, dan narik `KosJek` dengan `BeAT Drag`.
- **Pengalaman Hari ke-1**: Wajib ada 1 arahan singkat pembuka (*"Sisa 7 hari sebelum Ibu Kos nagih sewa Rp 500rb! Cek PC untuk kerja atau keluar naik motor."*).
- **Klimaks Babak 1**: Melunasi tagihan sewa minggu pertama tepat waktu.

### Babak 2 — Naik Kelas *(Pekerja, Pengusaha Kecil & Otomotif)*
- **Fantasi**: Mulai punya tabungan, kendaraan lebih layak, akses ke seluruh kota (`Zone 2–4`), dan pilihan karier yang makin menguntungkan.
- **Fokus**:
  - Membuka rekening, tarik/setor, dan deposito di **Bank Melati**.
  - Mengurus **SKCK** di Polsek (+15% tip `KosJek` / syarat kerja formal).
  - Fokus pada pengumpulan modal (bukan dekorasi manual / upgrade hardware PC yang sudah dicoret dari cakupan).
  - Membeli/mencicil kendaraan di Showroom → membuka **KosCar** & **Supir Angkot** (Pangkalan Pasar `Zone 3`).
  - Tune-up di Bengkel + isi BBM di SPBU (`Zone 4`) → ikut **Balap Drag Resmi**.
  - Membangun relasi dengan NPC warga untuk diskon, perk, dan event (termasuk *bantu pedagang pasang QRIS*).
- **Jembatan ke Babak 3**: Muncul opsi/event **Nego Beli Gedung Kos Melati 04** (pembelian tunai atau skema **KPR Bank Melati**).

### Babak 3 — Juragan Kos *(Perubahan Peran Inti)*
- **Fantasi**: **Peran berbalik 180°** — dari *dikejar sewa Ibu Kos* menjadi *pemilik gedung yang nagih sewa & merawat penyewa*.
- **Fokus**:
  - Kamar awal pemain berubah status menjadi **Kamar Owner** (bebas sewa; jika nanti ingin rasa naik kelas, cukup **swap preset 1 ruangan penuh** `Standar → Kos Mewah`, bukan pasang dekorasi satu-per-satu).
  - Terbuka **Lorong Kos 3D** dengan 4–6 kamar penyewa yang bisa:
    - Direnovasi bertahap: *Standar (Kipas)* → *AC* → *Estetik* → ***Kos Mewah***.
    - Disewakan ke penyewa NPC dengan profil berbeda (mahasiswa, karyawan, driver, gamer — beda tarif, disiplin bayar, dan risiko masalah).
    - Dikelola operasionalnya (token listrik gedung, patungan Wi-Fi, kebersihan, komplain, penyewa telat bayar, atau penyewa rusuh yang bisa diselesaikan lewat dialog/polisi/gulet).
- **Ekonomi Baru**: Pemasukan pasif mingguan dari penyewa masuk langsung ke **Bank / KosPay**, menjadi modal ekspansi ke Babak 4.

### Babak 4 — Bos Jalan Melati *(Endgame & Endless Sandbox)*
- **Fantasi**: Penguasa properti & gaya hidup di kawasan Melati.
- **Fokus**:
  - Membeli/membangun **Kos Mewah Cabang ke-2** di `Zone 5`.
  - Kemitraan/akuisisi usaha lokal (`Warung`, `Kopdes`, `MBG`, `Bengkel`, `Showroom`).
  - Koleksi kendaraan sport/supercar & juara kelas puncak **Balap Drag Resmi**.
  - Mode sandbox bebas tanpa batas hari setelah milestone puncak tercapai (dengan layar perayaan & gelar akhir).

---

## 3. Core Loop Harian & Mingguan

```mermaid
flowchart TD
    M["Pagi (07:30)<br/>Cek Cuaca, Event Harian, Status & Buku Target"] --> C{"Pilih Fokus Hari Ini"}
    C --> W["Kerja & Karier<br/>KosWork / KosJek / Angkot / Kasir / Drag"]
    C --> E["Ekonomi & Belanja<br/>Pasar / Minimarket / Warung / Bank / Showroom"]
    C --> H["Kelola Kos & Sosial<br/>Rawat Kamar / Penyewa / Relasi NPC"]
    C --> X["Risiko Jalanan (Opsional)<br/>Gulet / Nyopet / Patroli Polisi"]
    W --> N["Malam / Tidur<br/>Rekap Harian + Bunga/Cicilan + Tagihan"]
    E --> N
    H --> N
    X --> N
    N --> M
```

- **Loop Mikro (1–5 menit)**: Gerak → Interaksi/Kerja/Balap/Jual-Beli → Feedback uang/energi/mood/relasi → Pilih aksi berikutnya.
- **Loop Harian (1 hari in-game)**: Atur dompet tunai vs saldo bank, kejar target harian, makan/istirahat, tidur untuk rekap harian.
- **Loop Mingguan (tiap 7 hari)**: Tagihan sewa (Babak 1–2) atau **panen sewa penyewa** (Babak 3–4), tagihan Wi-Fi/PLN, cicilan kendaraan/KPR, dan bunga deposito Bank Melati.

---

## 4. Sistem Ekonomi 2 Kantong: `Tunai (Dompet)` vs `Bank / KosPay (QRIS)`

Satu aturan realisme khas Indonesia yang langsung menghidupkan seluruh kota: **saldo rekening tidak otomatis bisa dibelanjakan di semua tempat.**

### 4.1 Tabel Aturan Pembayaran

| Kategori / Lokasi | Uang Masuk Ke | Metode Bayar | Catatan Gameplay |
| :--- | :--- | :--- | :--- |
| **KosWork (PC)** | Bank / KosPay | — | Transfer klien otomatis ke rekening |
| **KosJek / KosCar** | Campur (QRIS ke Bank, Tip ke Tunai) | — | Mendorong pemain tetap punya uang tunai & saldo |
| **Supir Angkot** | **Tunai** | — | Ongkos penumpang tunai (bisa disetor ke Bank agar aman) |
| **Balap Drag Resmi** | Bank (Hadiah resmi) | Tunai / QRIS (biaya daftar) | Legal, bebas Heat polisi |
| **Sewa Penyewa Kos** | Bank / KosPay *(default)* | — | Bisa ada event penyewa bayar tunai |
| **Gulet / Nyopet** | **Tunai** | — | Uang hasil jalanan langsung masuk dompet |
| **Bakso Mas Joko, Gorengan, Pasar Melati** | — | **Tunai Saja** | Nggak bisa beli kalau dompet kosong (kecuali setelah event *Bantu Pasang QRIS*!) |
| **Warung Madura** | — | Tunai *(default)* → +QRIS *(unlock)* | Upgrade bertahap sesuai progres/relasi |
| **Minimarket 24 Jam, Kopdes, SPBU, RS, Bengkel, Showroom** | — | **Tunai / QRIS** | QRIS memotong langsung saldo Bank dengan efek audio *"Ting!"* |
| **ATM Minimarket** | Pindah kantong | Tarik / Setor | Dekat & praktis, kena biaya admin (mis. Rp 2.500–Rp 5.000) |
| **Bank Melati** | Pindah kantong | Tarik / Setor / Deposito / KPR | **Gratis admin**, bunga deposito mingguan, cicilan KPR properti/kendaraan, histori mutasi |
| **Risiko Pingsan / Kalah Gulet / Kecopetan** | Potong **Tunai** | — | **Saldo Bank selalu aman** — alasan kuat rutin setor tunai |

### 4.2 Aturan Anti-Frustrasi (Biar Realistis Tapi Tetap Asik)
1. **Modal Awal Hari ke-1** dibagi dua (contoh preset *Normal* prod: **Tunai Rp 150.000 + Bank Rp 200.000**).
2. **Transaksi ATM 2 klik**: tombol nominal preset (`50rb`, `100rb`, `200rb`, `500rb`, `Custom`) + info saldo jelas di HUD atas.
3. **1 Fungsi Pembayaran Terpusat** agar migrasi aman tanpa edit ratusan baris sekaligus:
   ```js
   // Konsep API pusat (di src/systems/economy-wallet.js nanti)
   G.wallet = {
     cash: 150000,
     bank: 200000,
     deposit: 0,
     transactions: []
   };
   // allowed: ['cash'] | ['qris'] | ['cash', 'qris']
   G.pay(amount, { allowed: ['cash'], preferred: 'cash', label: 'Bakso Mas Joko' });
   ```
   *(Selama masa transisi, `G.sim.money` bisa dijadikan getter/mirror kompatibilitas sementara untuk UI lama.)*

---

## 5. Peta Ekspansi Kota (`Jalan Melati 2D`: Zone 0 → Zone 5)

*(Di kode saat ini `src/scenes/street/street-2d-assets-and-hud.js`, Zone menggunakan indeks `0, 1, 2` dengan lebar referensi `1280px` per layar.)*

| Zone | Nama Kawasan | Bangunan / Spot | Pembayaran | Status Saat Ini → Target | Syarat / Buka Di |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **0** | **Gang Kos & Jajan** | Kos Melati 04 *(Kamar Owner + Lorong Kos)*, Bakso Mas Joko, Warung Madura, Gorengan | Tunai *(QRIS unlockable)* | Kamar Kos 3D; sisanya 2D POV → **Semua 3D** | Terbuka Hari ke-1 *(Beli Kos di Babak 2/3)* |
| **1** | **Niaga & Bengkel** | Kopdes Merah Putih, Dapur Sentra MBG, Bengkel Jaya | Tunai / QRIS | 2D POV → **Semua 3D** | Terbuka Hari ke-1 |
| **2** | **Layanan & Otomotif** | Klinik & RS Melati, Polsek Melati, Showroom Jaya | Tunai / QRIS | Modal 2D → **Semua 3D** | Terbuka Hari ke-1 |
| **3** | **Pasar, Minimarket & Keuangan** | **Pasar Melati**, **Minimarket 24 Jam** (+ATM), **Bank Melati**, **Pangkalan Angkot** | Pasar: Tunai · Mini/Bank: Tunai/QRIS | **Rencana Baru** (mulai 2D POV → **Semua 3D**) | Terbuka (Angkot butuh **punya mobil/angkot**) |
| **4** | **SPBU & Balap Drag** | **Pom Bensin (SPBU)**, **Arena Balap Drag Resmi** | Tunai / QRIS | **Rencana Baru** (slot BBM dipindah dari Bengkel) | Terbuka (Balap butuh **kendaraan + BBM + biaya daftar**) |
| **5** | **Kawasan Elite** | **Tanah / Gedung Kos Mewah Cabang 2**, Ruko Usaha | Bank / KPR / QRIS | **Rencana Endgame** (Interior Lobby & Unit Mewah 3D) | Terbuka di Babak 3–4 (Syarat: punya Kos Melati 04 / skor kredit Bank) |

### Rantai Keterkaitan Antar Zone

```mermaid
flowchart LR
    Z0["Zone 0<br/>Kos & Jajan"] --> Z1["Zone 1<br/>Kopdes, MBG, Bengkel"]
    Z1 --> Z2["Zone 2<br/>RS, Polsek, Showroom"]
    Z2 --> Z3["Zone 3<br/>Pasar, Minimarket, Bank, Pangkalan Angkot"]
    Z3 --> Z4["Zone 4<br/>SPBU & Balap Drag Resmi"]
    Z4 --> Z5["Zone 5<br/>Kos Mewah & Ruko Elite"]
```

---

## 6. Sistem Karier & Penghasilan Multi-Jalur

Semua jalur kerja harus punya **identitas rasa, syarat buka, & risiko** yang berbeda supaya pemain bebas memilih gaya main:

| Jalur Karier | Lokasi | Syarat Buka | Masuk Ke | Sifat & Risiko |
| :--- | :--- | :--- | :--- | :--- |
| **Freelance PC (`KosWork`)** | Kamar Kos (Zone 0) | Hari ke-1 *(Wi-Fi aktif)* | Bank | Stabil, makan kWh & energi, bayaran naik dari skill/proyek & reputasi (tanpa upgrade PC manual) |
| **Ojol / Kurir (`KosJek`)** | Jalan Melati | Hari ke-1 (`BeAT Drag`) | Campur | Aktif keliling, butuh BBM, bonus cuaca hujan & `SKCK` (+15%) |
| **Part-Time Kasir** | Minimarket (Zone 3) | SKCK / Relasi *(opsional)* | Bank | Shift tetap, aman dari hujan/panas, bonus diskon minimarket |
| **KosCar** | Jalan Melati | Punya mobil (`Brio`+) | Bank | Tarif jauh lebih besar dari motor, butuh BBM lebih boros |
| **Supir Angkot** | Pangkalan Pasar (Zone 3) | **Punya mobil angkot/MPV** | **Tunai** | Rute bolak-balik Zone 0 ↔ Zone 3, uang tunai deras, rawan macet/BBM/setor ke Bank |
| **Balap Drag Resmi** | Sirkuit Drag (Zone 4) | Kendaraan + BBM + Biaya daftar | Bank | Hadiah besar berbasis skill & tune-up Bengkel, **legal (0 Heat)** |
| **Juragan Kos (Pasif)** | Kos Melati 04 & Zone 5 | Beli kos / KPR Bank | Bank | Penghasilan pasif mingguan + manajemen kamar & penyewa |
| **Gulet / Nyopet (Ilegal)** | Trotoar semua zone | Bebas | **Tunai** | Risiko tinggi: **Heat 0–3**, patroli Polsek, biaya IGD RS Melati |

> **Prinsip Balancing Ekonomi**: Kerja legal + progres kendaraan/properti harus selalu menjadi jalur paling berkelanjutan. Aksi ilegal (`Nyopet`/`Gulet`) hanya menguntungkan sebagai *jalan pintas darurat* — loot harus dikalibrasi ulang agar tidak menyaingi gaji kerja PC/KosJek tanpa risiko yang sepadan.

---

## 7. Arsitektur Teknis Skalabel (Siap Zone 0–5+ & Semua Ruangan 3D)

Memanfaatkan struktur modular `src/` saat ini (47 file JS, Vite ES Modules, 1 `WebGLRenderer`):

### 7.1 Pola `WORLD_ZONES` + `INTERIOR_REGISTRY`

Saat ini `switchWorldZone()` di [`src/scenes/street/beat-drag-and-zones.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/scenes/street/beat-drag-and-zones.js#L875-L905) masih meng-hardcode daftar `_POV_ZONE_KEYS` dan satu `G.roomGroup`. Ganti bertahap dengan 2 registry data-driven:

```mermaid
flowchart TD
    S["Jalan Melati 2D (Hub Utama)<br/>WORLD_ZONES[0..N] · Lazy-load ±1 Zone"] --> R{"INTERIOR_REGISTRY<br/>enterBuilding(buildingId)"}
    R -->|mode: '3d_room'| T3["Interior 3D Aktif (1 WebGLRenderer)<br/>load() → enter() → tick(dt) → dispose()"]
    R -->|mode: '2d_pov'| T2["POV 2D Overlay Sementara<br/>Untuk gedung yang 3D-nya belum dibuat"]
    T3 -->|Keluar Pintu / E| S
    T2 -->|Tutup / E| S
```

1. **Kontrak `WORLD_ZONES`** (`src/config/world-zones.js` — target):
   - Menampung `{ id, name, bgKey, theme, landmarks[], neighbors: { left, right }, trafficProfile, unlockedBy }`.
   - Menambah **Zone 3, 4, 5** cukup menambah entri data + aset background tanpa mengubah logika navigasi inti.
2. **Kontrak `INTERIOR_REGISTRY`** (`src/config/interior-registry.js` — target):
   - Setiap gedung punya `{ id, label, mode: '2d_pov' | '3d_room', paymentRules, loader, mount }`.
   - Meng-upgrade gedung dari 2D POV → 3D cukup mengganti `mode: '2d_pov'` menjadi `'3d_room'` dan mendaftarkan modul `load() / tick(dt) / dispose()`.
3. **Aturan Memori Android (Wajib)**:
   - **Selalu 1 `WebGLRenderer`**.
   - **Load-on-Enter & Dispose-on-Exit**: keluar dari interior 3D wajib me-release geometry, material, texture, dan listener khusus scene tersebut sebelum memuat interior 3D berikutnya.
   - **Lazy-Load Aset 2D per Zone**: preload hanya `zone aktif ± 1` agar HP RAM 3–4 GB tetap ringan saat Zone 0–5 sudah penuh.
4. **Pisahkan Logika Bisnis dari Presentasi**:
   - Aturan toko, Bank/ATM, QRIS, pasar grosir, angkot, balap drag, dan sewa penyewa wajib tinggal di `src/systems/` (bukan menempel di DOM/POV 2D).
   - Dengan begitu, ketika tampilan 2D sebuah gedung diganti 3D, **seluruh gameplay dan save data tetap 100% utuh**.

### 7.2 Skema Save Data Masa Depan (di atas `anak_kos_save_v17`)

```js
// Tambahan bertahap pada save layer (versi skema terkelola + migrasi aman)
{
  schemaVersion: 2,
  wallet: { cash: 150000, bank: 200000, deposit: 0, qrisUnlocked: { bakso: false, warung: false, gorengan: false } },
  loans: { kasbon: null, vehicleLoans: [], mortgages: [] },
  properties: {
    kos_melati_04: {
      owned: false,
      price: 15000000, // angka final ditentukan saat balancing prod
      rooms: [
        // { id: 'owner', tier: 'standard', isOwner: true }
        // { id: 'r1', tier: 'kipas', tenantId: null, rent: 500000, arrears: 0, condition: 100 }
      ]
    },
    kos_mewah_z5: { owned: false, rooms: [] }
  },
  careers: {
    kosjek: { completed: 0, rating: 5.0 },
    angkot: { unlocked: false, trips: 0, ownedAngkotId: null },
    minimarket: { shiftCount: 0 },
    dragRace: { wins: 0, tier: 1, bestTimeMs: null }
  },
  world: { unlockedZones: [0, 1, 2], currentZone: 0, activeBuilding: 'kos_owner_room' }
}
```

---

## 8. Urutan Prioritas Konversi Gedung ke Ruangan 3D

Kerjakan **1 gedung per milestone** agar game selalu bisa dimainkan & dites:

1. **Kamar Kos Owner** *(sudah 3D)* — tetap jadi standar kualitas visual & interaksi.
2. **Lorong Kos Melati 04 (+ Unit Penyewa)** — paling besar dampaknya untuk identitas *Juragan Kos*.
3. **Minimarket 24 Jam (Zone 3)** — sering dikunjungi, ada ATM, rak QRIS, dan shift kasir.
4. **Bank Melati (Zone 3)** — momen visual keren untuk transaksi besar, deposito, & tanda tangan KPR beli kos.
5. **Warung Madura / Kopdes (Zone 0–1)** — toko harian paling akrab di awal game.
6. **Dapur Sentra MBG (Zone 1)** — bisa dikembangkan jadi gameplay kerja dapur/katering.
7. **Polsek Melati (Zone 2)** — cutscene pemeriksaan patroli, SKCK, dan ruang tahanan 3D.
8. **Klinik & RS Melati (Zone 2)** — cutscene IGD 3D saat pingsan atau kalah gulet.
9. **Bengkel Jaya & Showroom Jaya (Zone 1–2)** — pamer motor/mobil 3D milik pemain secara nyata.
10. **Pasar Melati (Zone 3)** & **Paddock Sirkuit Drag (Zone 4)** — suasana ramai & klimaks otomotif.

---

## 9. Audit Flow Saat Ini (Masalah Baseline `v20.4.0` yang Harus Dibereskan Dulu)

Sebelum menumpuk fitur Zone 3–5, catatan nyata dari kode saat ini:

1. **Dead code Decor / Upgrade PC / Delivery Unboxing** *(resmi dicoret dari cakupan)*: tombol UI di PC (`#tab-shop`) & HP (`KosMart` `validMartCats`) sudah dihapus/dibatasi, jadi pemain **tidak bisa mengaksesnya**; namun HTML `#tab-shop`/`#km-upgrade-panel`/`#km-eq-panel`, cabang lama di [`src/systems/smartphone-os.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/smartphone-os.js#L490-L619), serta modul `catalog-and-upgrades.js` & `unboxing-3d.js` masih tertinggal di bundle (kandidat *cleanup* untuk meringankan build, hati-hati karena `animate()` masih berada di `catalog-and-upgrades.js`).
2. **Sistem `cleanliness` mati**: `G.sim.cleanliness = 100` dipaksa tiap tick ([`src/systems/sim-tick-and-wardrobe.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/sim-tick-and-wardrobe.js#L19)), padahal logika pengurangan kebersihan masih jalan di baris bawahnya.
3. **BBM / Refuel menggantung**: `getNearbyFuelStation()` ([`src/scenes/street/street-3d-and-missions.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/scenes/street/street-3d-and-missions.js#L653-L661)) masih merujuk koordinat 3D lama, sedangkan slot Isi Bensin sudah dilepas dari Bengkel menunggu Zone 4 SPBU.
4. **3 sistem event berjalan paralel**: `triggerDailyRandomEvent` ([`src/systems/survival-core.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/survival-core.js#L305)), `DAILY_EVENTS` ([`src/systems/weather-and-social.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/weather-and-social.js#L197)), dan `PlayableEventsSystem` ([`src/systems/playable-events.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/playable-events.js)) perlu disatukan jadwal/prioritasnya.
5. **Skala target & ekonomi belum sinkron**: `Buku Target` ([`src/ui/nota-icons.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/ui/nota-icons.js#L86-L143)) berhenti di Rp 3 juta sementara Showroom ([`src/systems/showroom-jaya.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/showroom-jaya.js#L18-L78)) sampai Rp 15 juta; loot `Karyawan` Rp 30rb ([`src/scenes/combat/street-brawl.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/scenes/combat/street-brawl.js#L31)) hampir setara 1 proyek `KosWork` Input Data Rp 28rb ([`src/systems/koswork-and-fridge.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/systems/koswork-and-fridge.js#L21)).
6. **Saldo awal masih mode testing**: `99.999.000.000` di [`src/config/game-config.js`](file:///c:/Users/HDD/Documents/KosMewahSimulator/src/config/game-config.js#L8-L21) *(gunakan `?prod=1` saat uji pacing)*.
7. **Onboarding Hari ke-1 belum ada**: pemain langsung masuk kamar tanpa arahan singkat target minggu pertama.
8. **Nama karakter hardcoded**: dialog RS/Polsek/Buku Target masih menyebut `"Bang Udin"` walau pemain memilih `Sawit Man` atau `Legenda Owi`.

---

## 10. Roadmap Eksekusi Bertahap

| Tahap | Ruang Lingkup | Definition of Done (DoD) |
| :---: | :--- | :--- |
| **1. Stabilkan Demo & Hook** | Rapikan `cleanliness`, nama karakter dinamis, satu jalur event, onboarding Hari ke-1, teaser *"Beli Kos Melati 04"* di `Buku Target`, & jadwal *cleanup* dead code dekor/upgrade PC | Game enak dimainkan dari Hari ke-1 sampai Hari ke-7 pada mode `?prod=1` tanpa alur mati/nyangkut |
| **2. Pondasi Skalabel** | Buat `WORLD_ZONES`, `INTERIOR_REGISTRY`, kontrak `dispose()` scene 3D, & modul ekonomi `wallet` (`cash` vs `bank`/`qris`) dengan adapter kompatibel `G.sim.money` | Nambah zone/bangunan baru tidak perlu menyentuh `switchWorldZone()` secara manual; build & save lama tetap aman |
| **3. Zone 3 Vertical Slice** | Tambah **Zone 3** (versi 2D POV dulu): **Pasar Melati** (Tunai), **Minimarket 24 Jam** (QRIS + ATM), **Bank Melati** (tarik/setor gratis, deposito), & **Pangkalan Angkot** *(syarat: punya mobil/angkot)* | Loop `Gaji Bank → Tarik Tunai → Belanja Pasar/Bakso` & karir **Supir Angkot** bisa dimainkan end-to-end |
| **4. Fitur Juragan Kos** | Sistem **Beli Kos Melati 04** (tunai/KPR Bank) + **Lorong Kos 3D** (renovasi kamar, pilih penyewa NPC, tagih sewa mingguan, komplain dasar) | Peran pemain resmi bergeser dari *penyewa* menjadi *juragan kos* dengan arus kas pasif nyata |
| **5. Zone 4 (SPBU & Balap Drag)** | Tambah **Zone 4**: **SPBU** (nutup loop BBM resmi) & **Arena Balap Drag Resmi** (pakai stat kendaraan + tune-up Bengkel, sistem bracket/hadiah) | Tune-up Bengkel & bensin terasa krusial dan mengasyikkan |
| **6. Migrasi 3D Bertahap & Zone 5** | Konversi gedung ke 3D sesuai urutan Bagian 8 (1 gedung per rilis) + buka **Zone 5 (Kos Mewah Cabang 2 & Akuisisi Usaha)** + preset grafis Android `LOW/MED/HIGH` + kompresi `.glb` | Semua interior utama 3D berjalan stabil 30–60 FPS di Android tanpa kebocoran memori |

---

## 11. Aturan Emas Biar Proyek Nggak Nyasar / Burnout

1. **Maksimal 1 fitur besar atau 1 ruangan 3D dalam satu siklus** — selesaikan sampai *masuk → interaksi → simpan → keluar* mulus sebelum pindah ke gedung lain.
2. **Data dulu, visual 3D belakangan** — buat mekanik baru jalan dulu di data/2D ringan; begitu terasa seru & seimbang, baru upgrade tampilannya ke ruangan 3D.
3. **Wajib uji pakai `?prod=1`** tiap selesai mengubah harga, gaji, pajak, atau aturan `Tunai vs Bank/QRIS`.
4. **Jangan pernah mengorbankan performa Android** — selalu `dispose()` interior 3D saat keluar & lazy-load aset jalan 2D per zone.
5. **Satu North Star**: setiap ide baru harus menjawab pertanyaan: *"Ini membantu pemain merasakan perjalanan dari Anak Kos kere → Juragan Kos Mewah?"*
6. **Bukan Game Cozy Dekorasi**: jangan tambah sistem *furniture placement*/dekorasi manual atau upgrade hardware PC modular di Three.js. Kalau butuh visual naik kelas, cukup gunakan **preset 1 ruangan/gedung utuh** (`Standar` → `Mewah`).
