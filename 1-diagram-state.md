# Diagram State NFA - Sistem Pemilihan Kursi Bioskop

## Deskripsi NFA

Non-deterministic Finite Automaton (NFA) untuk sistem pemilihan kursi bioskop memiliki beberapa state yang merepresentasikan status setiap kursi.

## States (Keadaan)

1. **AVAILABLE** (Tersedia) - Kursi kosong dan dapat dipilih
2. **SELECTED** (Terpilih) - Kursi sedang dipilih oleh user (belum dikonfirmasi)
3. **RESERVED** (Tersimpan) - Kursi sudah dikonfirmasi dan disimpan dalam session
4. **OCCUPIED** (Terisi) - Kursi sudah dibooking oleh user lain
5. **LOCKED** (Terkunci) - Kursi terkunci sementara (misal: sedang diproses)

## Alphabet (Input Symbols)

- `SELECT` - User memilih kursi
- `CONFIRM` - User mengkonfirmasi pemilihan
- `CANCEL` - User membatalkan pemilihan
- `RELEASE` - Sistem melepaskan kursi (timeout atau logout)
- `BOOK` - Kursi dibooking oleh user lain
- `UNLOCK` - Sistem membuka kunci kursi

## Transition Function (Fungsi Transisi)

| Current State | Input   | Next State(s) | Keterangan                           |
| ------------- | ------- | ------------- | ------------------------------------ |
| AVAILABLE     | SELECT  | SELECTED      | User memilih kursi                   |
| SELECTED      | CONFIRM | RESERVED      | User mengkonfirmasi                  |
| SELECTED      | CANCEL  | AVAILABLE     | User membatalkan                     |
| SELECTED      | RELEASE | AVAILABLE     | Timeout atau logout                  |
| RESERVED      | RELEASE | AVAILABLE     | User logout atau timeout             |
| AVAILABLE     | BOOK    | OCCUPIED      | Kursi dibooking user lain            |
| SELECTED      | BOOK    | OCCUPIED      | Kursi dibooking saat dipilih         |
| AVAILABLE     | SELECT  | LOCKED        | (Non-deterministic) Bisa juga LOCKED |
| LOCKED        | UNLOCK  | AVAILABLE     | Sistem membuka kunci                 |
| LOCKED        | BOOK    | OCCUPIED      | Kursi dibooking saat terkunci        |

## Diagram State Visual

```
                    SELECT
        ┌─────────────────────────────┐
        │                             │
        ▼                             │
   [AVAILABLE]                        │
        │                             │
        │ SELECT                      │
        │                             │
        ▼                             │
   [SELECTED]                         │
        │                             │
        ├─── CONFIRM ───► [RESERVED]  │
        │                             │
        ├─── CANCEL ────► [AVAILABLE] │
        │                             │
        └─── RELEASE ───► [AVAILABLE] │
                                      │
        ┌─────────────────────────────┘
        │
        │ BOOK (dari state manapun)
        │
        ▼
   [OCCUPIED]
        │
        │ (tidak bisa kembali)
        │

   [AVAILABLE] ──SELECT──► [LOCKED] ──UNLOCK──► [AVAILABLE]
                              │
                              │ BOOK
                              ▼
                         [OCCUPIED]
```

## Karakteristik NFA

1. **Non-deterministic**: Dari state AVAILABLE dengan input SELECT, bisa transit ke SELECTED atau LOCKED
2. **Multiple transitions**: Beberapa state bisa menerima input yang sama dengan hasil berbeda
3. **Epsilon transitions**: Tidak ada (NFA tanpa epsilon)

## Initial State

- **AVAILABLE** - Semua kursi dimulai dari state ini

## Final States (Accepting States)

- **RESERVED** - State akhir yang diinginkan (kursi berhasil dipesan)
- **OCCUPIED** - State akhir (kursi sudah dibooking)

## Contoh Jalur Transisi

**Jalur Sukses:**

```
AVAILABLE → SELECT → SELECTED → CONFIRM → RESERVED
```

**Jalur Batal:**

```
AVAILABLE → SELECT → SELECTED → CANCEL → AVAILABLE
```

**Jalur Konflik:**

```
AVAILABLE → SELECT → SELECTED → BOOK → OCCUPIED
```
