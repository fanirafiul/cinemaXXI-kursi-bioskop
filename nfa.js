// NFA (Non-deterministic Finite Automaton) untuk Sistem Pemilihan Kursi Bioskop

class SeatNFA {
    constructor() {
        // States
        this.STATES = {
            AVAILABLE: 'AVAILABLE',
            SELECTED: 'SELECTED',
            RESERVED: 'RESERVED',
            OCCUPIED: 'OCCUPIED',
            LOCKED: 'LOCKED'
        };

        // Input Symbols
        this.INPUTS = {
            SELECT: 'SELECT',
            CONFIRM: 'CONFIRM',
            CANCEL: 'CANCEL',
            RELEASE: 'RELEASE',
            BOOK: 'BOOK',
            UNLOCK: 'UNLOCK'
        };

        // Transition table untuk NFA
        // Format: { currentState: { input: [nextStates] } }
        this.transitions = {
            [this.STATES.AVAILABLE]: {
                [this.INPUTS.SELECT]: [this.STATES.SELECTED, this.STATES.LOCKED], // Non-deterministic
                [this.INPUTS.BOOK]: [this.STATES.OCCUPIED]
            },
            [this.STATES.SELECTED]: {
                [this.INPUTS.CONFIRM]: [this.STATES.RESERVED],
                [this.INPUTS.CANCEL]: [this.STATES.AVAILABLE],
                [this.INPUTS.RELEASE]: [this.STATES.AVAILABLE],
                [this.INPUTS.BOOK]: [this.STATES.OCCUPIED]
            },
            [this.STATES.RESERVED]: {
                [this.INPUTS.RELEASE]: [this.STATES.AVAILABLE]
            },
            [this.STATES.LOCKED]: {
                [this.INPUTS.UNLOCK]: [this.STATES.AVAILABLE],
                [this.INPUTS.BOOK]: [this.STATES.OCCUPIED]
            },
            [this.STATES.OCCUPIED]: {
                // Terminal state - tidak ada transisi keluar
            }
        };

        // Initial state
        this.initialState = this.STATES.AVAILABLE;

        // Final states (accepting states)
        this.finalStates = [this.STATES.RESERVED, this.STATES.OCCUPIED];
    }

    /**
     * Melakukan transisi state berdasarkan input
     * @param {string} currentState - State saat ini
     * @param {string} input - Input symbol
     * @returns {string[]} Array of possible next states (NFA bisa memiliki multiple next states)
     */
    transition(currentState, input) {
        if (!this.transitions[currentState]) {
            return [];
        }

        const possibleTransitions = this.transitions[currentState][input];
        return possibleTransitions || [];
    }

    /**
     * Memilih next state dari multiple possibilities (untuk determinisasi)
     * Strategi: pilih state pertama yang valid
     * @param {string} currentState - State saat ini
     * @param {string} input - Input symbol
     * @param {function} validator - Function untuk validasi state yang dipilih
     * @returns {string|null} Next state yang dipilih atau null jika tidak valid
     */
    selectNextState(currentState, input, validator = null) {
        const possibleStates = this.transition(currentState, input);
        
        if (possibleStates.length === 0) {
            return null;
        }

        // Jika hanya satu kemungkinan, langsung return
        if (possibleStates.length === 1) {
            return validator && !validator(possibleStates[0]) ? null : possibleStates[0];
        }

        // Non-deterministic: pilih state pertama yang valid
        // Prioritas: SELECTED > LOCKED (untuk input SELECT)
        for (const nextState of possibleStates) {
            if (!validator || validator(nextState)) {
                return nextState;
            }
        }

        return null;
    }

    /**
     * Mengecek apakah state adalah final state
     * @param {string} state - State yang dicek
     * @returns {boolean}
     */
    isFinalState(state) {
        return this.finalStates.includes(state);
    }

    /**
     * Mengecek apakah transisi valid
     * @param {string} currentState - State saat ini
     * @param {string} input - Input symbol
     * @returns {boolean}
     */
    isValidTransition(currentState, input) {
        const possibleStates = this.transition(currentState, input);
        return possibleStates.length > 0;
    }

    /**
     * Mendapatkan semua kemungkinan next states (untuk debugging)
     * @param {string} currentState - State saat ini
     * @param {string} input - Input symbol
     * @returns {string[]}
     */
    getAllPossibleNextStates(currentState, input) {
        return this.transition(currentState, input);
    }
}

// Export untuk digunakan di modul lain
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SeatNFA;
}

