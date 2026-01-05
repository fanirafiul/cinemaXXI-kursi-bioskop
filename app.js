// Aplikasi Sistem Pemilihan Kursi Bioskop dengan NFA

class CinemaSeatApp {
    constructor() {
        this.nfa = new SeatNFA();
        this.seats = new Map(); // Map<seatId, state>
        this.selectedSeats = new Set(); // Set of selected seat IDs
        this.reservedSeats = new Set(); // Set of reserved seat IDs
        this.occupiedSeats = new Set(); // Set of occupied seat IDs
        this.lockedSeats = new Set(); // Set of locked seat IDs
        this.timer = null;
        this.timeRemaining = 300; // 5 menit dalam detik
        this.maxSeats = 20; // Maksimal 20 kursi dapat dipilih
        this.stateLog = [];
        
        // Harga kursi
        this.prices = {
            VIP: 75000,
            REGULAR: 50000
        };

        this.init();
    }

    init() {
        this.createSeatGrid();
        this.setupEventListeners();
        this.startTimer();
        this.loadInitialSeats();
        this.setupTicketModal();
        this.updateShowtimeDate();
        this.logStateTransition('SYSTEM', 'INIT', 'AVAILABLE', 'Aplikasi dimulai');
    }

    updateShowtimeDate() {
        const dateElement = document.getElementById('showtime-date');
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.textContent = today.toLocaleDateString('id-ID', options);
    }

    setupTicketModal() {
        const modal = document.getElementById('ticket-modal');
        const closeModal = document.getElementById('close-ticket-modal');
        const closeBtn = document.getElementById('close-ticket-btn');
        const printBtn = document.getElementById('print-ticket-btn');

        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        printBtn.addEventListener('click', () => {
            window.print();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    generateTicketNumber() {
        const prefix = 'TKT';
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}-${timestamp}-${random}`;
    }

    showTicket(reservedSeats) {
        const modal = document.getElementById('ticket-modal');
        const ticketsContainer = document.getElementById('tickets-container');
        const movieTitle = document.getElementById('movie-title').textContent;
        const showtime = document.getElementById('showtime-select').value;
        const date = document.getElementById('showtime-date').textContent;
        
        // Clear previous tickets
        ticketsContainer.innerHTML = '';

        // Create a ticket for each seat
        reservedSeats.forEach(seatId => {
            const seatElement = document.getElementById(`seat-${seatId}`);
            const seatType = seatElement?.dataset.seatType || 'REGULAR';
            const seatPrice = this.prices[seatType];
            const ticketNumber = this.generateTicketNumber();

            // Create ticket HTML
            const ticketHTML = `
                <div class="ticket-item">
                    <div class="ticket-body">
                        <div class="ticket-info">
                            <div class="ticket-section">
                                <div class="ticket-label">Film</div>
                                <div class="ticket-value">${movieTitle}</div>
                            </div>
                            <div class="ticket-section">
                                <div class="ticket-label">Tanggal & Jam Tayang</div>
                                <div class="ticket-value">${date} - ${showtime} WIB</div>
                            </div>
                            <div class="ticket-section">
                                <div class="ticket-label">Kursi</div>
                                <div class="ticket-value ticket-seat">${seatId}</div>
                            </div>
                            <div class="ticket-section">
                                <div class="ticket-label">Harga</div>
                                <div class="ticket-value ticket-price">Rp ${seatPrice.toLocaleString('id-ID')}</div>
                            </div>
                            <div class="ticket-section">
                                <div class="ticket-label">Nomor Tiket</div>
                                <div class="ticket-value ticket-number">${ticketNumber}</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            ticketsContainer.innerHTML += ticketHTML;
        });

        // Show modal
        modal.style.display = 'flex';
    }

    createSeatGrid() {
        const grid = document.getElementById('seat-grid');
        grid.innerHTML = '';

        const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        const cols = 12;

        rows.forEach((row, rowIndex) => {
            // Label alfabet di kiri
            const rowLabel = document.createElement('div');
            rowLabel.className = 'row-label';
            rowLabel.textContent = row;
            grid.appendChild(rowLabel);

            // Kursi 1-6 (sebelum tangga)
            for (let col = 1; col <= 6; col++) {
                const seatId = `${row}${col}`;
                const seat = document.createElement('div');
                seat.className = 'seat available';
                seat.id = `seat-${seatId}`;
                seat.textContent = col;
                seat.dataset.seatId = seatId;
                
                // Tentukan jenis kursi (VIP untuk baris belakang)
                const isVIP = rowIndex >= 6;
                seat.dataset.seatType = isVIP ? 'VIP' : 'REGULAR';
                
                seat.addEventListener('click', () => this.handleSeatClick(seatId));
                grid.appendChild(seat);

                // Initialize seat state
                this.seats.set(seatId, this.nfa.STATES.AVAILABLE);
            }

            // Tangga di antara kursi 6 dan 7
            const aisle = document.createElement('div');
            aisle.className = 'aisle';
            grid.appendChild(aisle);

            // Kursi 7-12 (setelah tangga)
            for (let col = 7; col <= cols; col++) {
                const seatId = `${row}${col}`;
                const seat = document.createElement('div');
                seat.className = 'seat available';
                seat.id = `seat-${seatId}`;
                seat.textContent = col;
                seat.dataset.seatId = seatId;
                
                // Tentukan jenis kursi (VIP untuk baris belakang)
                const isVIP = rowIndex >= 6;
                seat.dataset.seatType = isVIP ? 'VIP' : 'REGULAR';
                
                seat.addEventListener('click', () => this.handleSeatClick(seatId));
                grid.appendChild(seat);

                // Initialize seat state
                this.seats.set(seatId, this.nfa.STATES.AVAILABLE);
            }
        });
    }

    loadInitialSeats() {
        // Simulasi beberapa kursi yang sudah occupied
        const randomOccupied = ['A5', 'B3', 'C7', 'D2', 'E9', 'F4', 'G3', 'H8', 'I2'];
        randomOccupied.forEach(seatId => {
            this.changeSeatState(seatId, this.nfa.INPUTS.BOOK);
        });
    }

    setupEventListeners() {
        document.getElementById('confirm-btn').addEventListener('click', () => this.confirmSelection());
        document.getElementById('cancel-btn').addEventListener('click', () => this.cancelSelection());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetAll());
    }

    handleSeatClick(seatId) {
        const currentState = this.seats.get(seatId);
        
        // Validasi: hanya bisa klik kursi yang available
        if (currentState === this.nfa.STATES.AVAILABLE) {
            // Validasi: maksimal kursi
            if (this.selectedSeats.size >= this.maxSeats) {
                this.showNotification(`Maksimal ${this.maxSeats} kursi dapat dipilih!`, 'warning');
                return;
            }

            this.changeSeatState(seatId, this.nfa.INPUTS.SELECT);
        } else if (currentState === this.nfa.STATES.SELECTED) {
            // Deselect kursi
            this.changeSeatState(seatId, this.nfa.INPUTS.CANCEL);
        } else if (currentState === this.nfa.STATES.OCCUPIED) {
            this.showNotification('Kursi ini sudah dibooking!', 'error');
        } else if (currentState === this.nfa.STATES.LOCKED) {
            this.showNotification('Kursi sedang diproses...', 'warning');
        }
    }

    changeSeatState(seatId, input) {
        const currentState = this.seats.get(seatId);
        
        if (!this.nfa.isValidTransition(currentState, input)) {
            this.showNotification(`Transisi tidak valid: ${currentState} dengan input ${input}`, 'error');
            return;
        }

        // Validator untuk memilih state yang tepat dari multiple possibilities
        const validator = (nextState) => {
            // Untuk SELECT, prioritaskan SELECTED jika masih ada slot
            if (input === this.nfa.INPUTS.SELECT) {
                if (nextState === this.nfa.STATES.SELECTED && this.selectedSeats.size < this.maxSeats) {
                    return true;
                }
                if (nextState === this.nfa.STATES.LOCKED) {
                    // Lock hanya jika ada konflik
                    return false; // Untuk demo, kita pilih SELECTED
                }
            }
            return true;
        };

        const nextState = this.nfa.selectNextState(currentState, input, validator);

        if (!nextState) {
            this.showNotification(`Tidak dapat melakukan transisi dari ${currentState} dengan ${input}`, 'error');
            return;
        }

        // Update state
        this.seats.set(seatId, nextState);
        this.updateSeatUI(seatId, nextState);
        this.updateSeatSets(seatId, currentState, nextState);
        this.updateUI();
        this.logStateTransition(seatId, input, currentState, nextState);
    }

    updateSeatSets(seatId, oldState, newState) {
        // Remove dari set lama
        if (oldState === this.nfa.STATES.SELECTED) {
            this.selectedSeats.delete(seatId);
        } else if (oldState === this.nfa.STATES.RESERVED) {
            this.reservedSeats.delete(seatId);
        } else if (oldState === this.nfa.STATES.OCCUPIED) {
            this.occupiedSeats.delete(seatId);
        } else if (oldState === this.nfa.STATES.LOCKED) {
            this.lockedSeats.delete(seatId);
        }

        // Add ke set baru
        if (newState === this.nfa.STATES.SELECTED) {
            this.selectedSeats.add(seatId);
        } else if (newState === this.nfa.STATES.RESERVED) {
            this.reservedSeats.add(seatId);
            this.selectedSeats.delete(seatId); // Remove dari selected karena sudah reserved
        } else if (newState === this.nfa.STATES.OCCUPIED) {
            this.occupiedSeats.add(seatId);
        } else if (newState === this.nfa.STATES.LOCKED) {
            this.lockedSeats.add(seatId);
        }
    }

    updateSeatUI(seatId, state) {
        const seatElement = document.getElementById(`seat-${seatId}`);
        if (!seatElement) return;

        // Remove semua state classes
        seatElement.className = 'seat';
        seatElement.classList.add(state.toLowerCase());

        // Update cursor
        if (state === this.nfa.STATES.OCCUPIED || state === this.nfa.STATES.LOCKED) {
            seatElement.style.cursor = 'not-allowed';
        } else {
            seatElement.style.cursor = 'pointer';
        }
    }

    confirmSelection() {
        if (this.selectedSeats.size === 0) {
            this.showNotification('Pilih minimal 1 kursi terlebih dahulu!', 'warning');
            return;
        }

        // Konfirmasi semua kursi yang selected
        const seatsToConfirm = Array.from(this.selectedSeats);
        seatsToConfirm.forEach(seatId => {
            this.changeSeatState(seatId, this.nfa.INPUTS.CONFIRM);
        });

        // Tampilkan kupon/tiket
        this.showTicket(seatsToConfirm);

        this.showNotification(`Berhasil memesan ${seatsToConfirm.length} kursi!`, 'success');
        this.resetTimer();
    }

    cancelSelection() {
        if (this.selectedSeats.size === 0) {
            this.showNotification('Tidak ada kursi yang dipilih!', 'warning');
            return;
        }

        const seatsToCancel = Array.from(this.selectedSeats);
        seatsToCancel.forEach(seatId => {
            this.changeSeatState(seatId, this.nfa.INPUTS.CANCEL);
        });

        this.showNotification('Pemilihan dibatalkan', 'warning');
    }

    resetAll() {
        // Reset semua kursi yang selected atau reserved (kecuali occupied)
        const allSeats = Array.from(this.seats.keys());
        allSeats.forEach(seatId => {
            const state = this.seats.get(seatId);
            if (state === this.nfa.STATES.SELECTED || state === this.nfa.STATES.RESERVED) {
                this.changeSeatState(seatId, this.nfa.INPUTS.RELEASE);
            }
        });

        this.showNotification('Semua kursi direset', 'warning');
        this.resetTimer();
    }

    startTimer() {
        this.timer = setInterval(() => {
            this.timeRemaining--;
            this.updateTimer();

            if (this.timeRemaining <= 0) {
                this.handleTimeout();
            } else if (this.timeRemaining <= 60) {
                // Warning 1 menit sebelum timeout
                const timerElement = document.getElementById('timer');
                timerElement.classList.add('warning');
            }
        }, 1000);
    }

    resetTimer() {
        this.timeRemaining = 300;
        const timerElement = document.getElementById('timer');
        timerElement.classList.remove('warning');
        this.updateTimer();
    }

    updateTimer() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        document.getElementById('timer').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    handleTimeout() {
        // Release semua kursi yang selected
        const seatsToRelease = Array.from(this.selectedSeats);
        seatsToRelease.forEach(seatId => {
            this.changeSeatState(seatId, this.nfa.INPUTS.RELEASE);
        });

        this.showNotification('Waktu habis! Kursi yang dipilih dikembalikan.', 'error');
        this.resetTimer();
    }

    updateUI() {
        // Update selected count
        document.getElementById('selected-count').textContent = this.selectedSeats.size;

        // Update total price
        let totalPrice = 0;
        this.selectedSeats.forEach(seatId => {
            const seatElement = document.getElementById(`seat-${seatId}`);
            const seatType = seatElement?.dataset.seatType || 'REGULAR';
            totalPrice += this.prices[seatType];
        });
        document.getElementById('total-price').textContent = `Rp ${totalPrice.toLocaleString('id-ID')}`;

        // Update selected seats display
        const displayElement = document.getElementById('selected-seats-display');
        if (this.selectedSeats.size === 0) {
            displayElement.textContent = 'Belum ada kursi dipilih';
        } else {
            displayElement.textContent = Array.from(this.selectedSeats).sort().join(', ');
        }

        // Update button states
        document.getElementById('confirm-btn').disabled = this.selectedSeats.size === 0;
        document.getElementById('cancel-btn').disabled = this.selectedSeats.size === 0;
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type} show`;

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    logStateTransition(seatId, input, fromState, toState) {
        const timestamp = new Date().toLocaleTimeString('id-ID');
        const logEntry = {
            timestamp,
            seatId,
            input,
            fromState,
            toState
        };

        this.stateLog.push(logEntry);

        // Update log display (tampilkan 10 terakhir)
        const logContent = document.getElementById('state-log-content');
        const recentLogs = this.stateLog.slice(-10).reverse();
        
        logContent.innerHTML = recentLogs.map(log => `
            <div class="log-entry">
                <span class="log-time">[${log.timestamp}]</span>
                <span class="log-transition">${log.seatId}</span>:
                <span>${log.fromState}</span> 
                <span style="color: #f39c12;">--${log.input}--></span> 
                <span class="log-state">${log.toState}</span>
            </div>
        `).join('');
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.cinemaApp = new CinemaSeatApp();
});

