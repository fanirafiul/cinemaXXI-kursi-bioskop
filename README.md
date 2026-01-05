# Sistem Pemilihan Kursi Bioskop dengan NFA

Aplikasi web untuk sistem pemilihan kursi bioskop yang mengimplementasikan Non-deterministic Finite Automaton (NFA).

## 📋 Struktur Proyek

```
automata/
├── 1-diagram-state.md      # Diagram state NFA
├── 2-aturan-aplikasi.md    # Aturan dan dokumentasi aplikasi
├── index.html              # File HTML utama
├── style.css               # Styling aplikasi
├── nfa.js                  # Implementasi NFA
├── app.js                  # Logika aplikasi
└── README.md               # Dokumentasi ini
```

## 🚀 Cara Menjalankan

1. Buka file `index.html` di browser web modern (Chrome, Firefox, Edge, dll)
2. Tidak perlu server atau instalasi khusus - aplikasi berjalan langsung di browser

## 🎯 Fitur Aplikasi

### 1. Sistem NFA

- Implementasi Non-deterministic Finite Automaton untuk manajemen state kursi
- 5 states: AVAILABLE, SELECTED, RESERVED, OCCUPIED, LOCKED
- Transisi state yang mengikuti diagram NFA

### 2. Pemilihan Kursi

- Grid kursi interaktif dengan 10 baris (A-J) dan 12 kolom
- Maksimal 20 kursi dapat dipilih sekaligus
- Visual feedback dengan warna berbeda untuk setiap state

### 3. Timer & Konfirmasi

- Timer 5 menit untuk konfirmasi pemilihan
- Auto-release kursi jika timeout
- Warning 1 menit sebelum timeout

### 4. Log Transisi State

- Real-time log semua transisi state NFA
- Menampilkan 10 transisi terakhir
- Informasi lengkap: seat ID, input, from state, to state

## 🎨 States dan Warna

| State     | Warna   | Deskripsi                        |
| --------- | ------- | -------------------------------- |
| AVAILABLE | Hijau   | Kursi tersedia dan dapat dipilih |
| SELECTED  | Kuning  | Kursi sedang dipilih             |
| RESERVED  | Biru    | Kursi sudah dikonfirmasi         |
| OCCUPIED  | Merah   | Kursi sudah dibooking            |
| LOCKED    | Abu-abu | Kursi terkunci sementara         |

## 📖 Cara Menggunakan

1. **Pilih Kursi**: Klik pada kursi hijau (AVAILABLE) untuk memilih
2. **Batal Pilihan**: Klik lagi pada kursi kuning (SELECTED) untuk membatalkan
3. **Konfirmasi**: Klik tombol "Konfirmasi" untuk menyimpan pilihan
4. **Batal Semua**: Klik tombol "Batal" untuk membatalkan semua pilihan
5. **Reset**: Klik tombol "Reset" untuk me-reset semua kursi yang selected/reserved

## 🔄 Transisi State NFA

### Jalur Sukses:

```
AVAILABLE → SELECT → SELECTED → CONFIRM → RESERVED
```

### Jalur Batal:

```
AVAILABLE → SELECT → SELECTED → CANCEL → AVAILABLE
```

### Jalur Timeout:

```
AVAILABLE → SELECT → SELECTED → RELEASE → AVAILABLE
```

## 💰 Harga Kursi

- **Kursi VIP** (Baris G-J): Rp 75.000
- **Kursi Reguler** (Baris A-F): Rp 50.000

Total harga dihitung otomatis berdasarkan kursi yang dipilih.

## 🛠️ Teknologi

- **HTML5**: Struktur aplikasi
- **CSS3**: Styling modern dengan gradient dan animasi
- **JavaScript (ES6+)**: Logika aplikasi dan implementasi NFA
- **No Dependencies**: Aplikasi murni vanilla JavaScript

## 📝 Dokumentasi Lengkap

- **Diagram State**: Lihat `1-diagram-state.md` untuk diagram NFA lengkap
- **Aturan Aplikasi**: Lihat `2-aturan-aplikasi.md` untuk aturan detail

## 🎓 Konsep NFA yang Diimplementasikan

1. **Non-deterministic**: Dari state AVAILABLE dengan input SELECT, bisa transit ke SELECTED atau LOCKED
2. **Multiple Transitions**: Beberapa state bisa menerima input yang sama
3. **State Management**: Setiap kursi memiliki state independen
4. **Transition Validation**: Validasi transisi sesuai dengan aturan NFA

## 🔍 Fitur Debugging

- Log transisi state real-time di bagian bawah aplikasi
- Setiap transisi menampilkan:
  - Timestamp
  - Seat ID
  - Input symbol
  - From state
  - To state

## 📱 Responsive Design

Aplikasi responsive dan dapat digunakan di desktop, tablet, dan mobile.

## ⚠️ Catatan

- Kursi yang sudah OCCUPIED tidak dapat dipilih
- Maksimal 20 kursi dapat dipilih sekaligus
- Timer akan reset setelah konfirmasi atau reset
- Data disimpan di memory browser (tidak persist setelah refresh)

---

**Dibuat untuk demonstrasi implementasi NFA dalam sistem pemilihan kursi bioskop**
# cinemaXXI-kursi-bioskop
