# Aturan Aplikasi Sistem Pemilihan Kursi Bioskop

## 1. Aturan Umum

### 1.1. Layout Bioskop

- Bioskop memiliki layout grid dengan baris (A-Z) dan kolom (1-20)
- Setiap kursi memiliki identifikasi unik (contoh: A1, A2, B1, B2)
- Kursi VIP biasanya berada di baris belakang
- Kursi reguler berada di baris depan dan tengah

### 1.2. Status Kursi

- **Hijau (Available)** : Kursi tersedia dan dapat dipilih
- **Kuning (Selected)** : Kursi sedang dipilih oleh user
- **Biru (Reserved)** : Kursi sudah dikonfirmasi dan tersimpan
- **Merah (Occupied)** : Kursi sudah dibooking oleh user lain
- **Abu-abu (Locked)** : Kursi terkunci sementara

## 2. Aturan Pemilihan Kursi

### 2.1. Seleksi Kursi

- User dapat memilih maksimal **20 kursi** sekaligus
- User hanya dapat memilih kursi dengan status **AVAILABLE**
- Ketika kursi dipilih, status berubah menjadi **SELECTED**
- Kursi yang dipilih akan ditampilkan dengan warna kuning

### 2.2. Konfirmasi Pemilihan

- User harus mengkonfirmasi pemilihan dalam waktu **5 menit**
- Setelah konfirmasi, status kursi berubah menjadi **RESERVED**
- Kursi yang sudah **RESERVED** tidak dapat dipilih oleh user lain
- Jika timeout, semua kursi **SELECTED** kembali ke **AVAILABLE**

### 2.3. Pembatalan

- User dapat membatalkan pemilihan sebelum konfirmasi
- Setelah dibatalkan, kursi kembali ke status **AVAILABLE**
- User dapat memilih ulang kursi yang sama

## 3. Aturan NFA (Non-deterministic Finite Automaton)

### 3.1. State Transitions

- Transisi mengikuti diagram state yang telah ditentukan
- Setiap aksi user memicu transisi state sesuai input symbol
- Sistem harus menangani transisi non-deterministic dengan benar

### 3.2. Konflik dan Race Condition

- Jika dua user memilih kursi yang sama, sistem menggunakan mekanisme locking
- Kursi yang sedang diproses akan masuk ke state **LOCKED**
- User pertama yang mengkonfirmasi akan mendapatkan kursi
- User kedua akan mendapat notifikasi bahwa kursi sudah tidak tersedia

### 3.3. Timeout Mechanism

- Kursi dengan status **SELECTED** akan timeout setelah 5 menit
- Timeout akan mengembalikan kursi ke state **AVAILABLE**
- Notifikasi akan muncul sebelum timeout (1 menit sebelum)

## 4. Aturan Validasi

### 4.1. Validasi Input

- User tidak dapat memilih kursi yang sudah **OCCUPIED**
- User tidak dapat memilih lebih dari 20 kursi
- User harus memilih minimal 1 kursi sebelum konfirmasi

### 4.2. Validasi Layout

- Kursi yang dipilih harus valid (dalam range baris dan kolom)
- Sistem harus mencegah pemilihan kursi yang tidak ada

## 5. Aturan UI/UX

### 5.1. Visual Feedback

- Setiap perubahan state harus memberikan feedback visual yang jelas
- Warna kursi harus sesuai dengan statusnya
- Animasi transisi untuk perubahan state

### 5.2. Informasi Display

- Tampilkan jumlah kursi yang dipilih
- Tampilkan total harga (jika ada perbedaan harga per baris)
- Tampilkan timer countdown untuk konfirmasi

### 5.3. Notifikasi

- Notifikasi sukses ketika kursi berhasil dikonfirmasi
- Notifikasi error jika kursi tidak tersedia
- Notifikasi warning sebelum timeout

## 6. Aturan Teknis

### 6.1. Session Management

- Status kursi disimpan dalam session storage atau local storage
- Data kursi yang sudah **RESERVED** harus persist
- Session timeout mengembalikan kursi **SELECTED** ke **AVAILABLE**

### 6.2. State Management

- Implementasi NFA harus mengikuti diagram state
- Setiap transisi harus valid sesuai dengan aturan NFA
- Log semua transisi untuk debugging

### 6.3. Error Handling

- Handle error jika transisi tidak valid
- Handle error jika kursi sudah tidak tersedia
- Handle error jika session timeout

## 7. Aturan Bisnis

### 7.1. Harga Kursi (Opsional)

- Kursi VIP: Rp 75.000
- Kursi Reguler: Rp 50.000
- Total harga dihitung berdasarkan jumlah dan jenis kursi

### 7.2. Pembayaran (Opsional untuk Future)

- Setelah konfirmasi, user dapat melakukan pembayaran
- Kursi akan tetap **RESERVED** sampai pembayaran selesai
- Setelah pembayaran, kursi menjadi **OCCUPIED**

## 8. Contoh Skenario

### Skenario 1: Pemilihan Sukses

1. User memilih kursi A1 (AVAILABLE → SELECTED)
2. User memilih kursi A2 (AVAILABLE → SELECTED)
3. User klik "Konfirmasi" (SELECTED → RESERVED)
4. Kursi A1 dan A2 sekarang RESERVED

### Skenario 2: Pembatalan

1. User memilih kursi B1 (AVAILABLE → SELECTED)
2. User klik "Batal" (SELECTED → AVAILABLE)
3. Kursi B1 kembali tersedia

### Skenario 3: Timeout

1. User memilih kursi C1 (AVAILABLE → SELECTED)
2. User tidak melakukan aksi selama 5 menit
3. Sistem otomatis mengembalikan (SELECTED → AVAILABLE)

### Skenario 4: Konflik

1. User A memilih kursi D1 (AVAILABLE → SELECTED)
2. User B mencoba memilih kursi D1 yang sama
3. Sistem menolak atau mengunci kursi (SELECTED → LOCKED)
4. User A mengkonfirmasi terlebih dahulu (LOCKED → RESERVED)
5. User B mendapat notifikasi kursi tidak tersedia
