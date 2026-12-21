// Note frequencies in Hz (equal temperament, A4 = 440 Hz).
// Names and ordering match the original table, so the grid in grid.js
// shows the same notes as before.

const SEMITONES = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4,
    'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9,
    'A#': 10, 'Bb': 10, 'B': 11
}

const NOTE_ORDER = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B']

function buildNoteTable() {
    const names = []
    for (let octave = 0; octave <= 7; octave++) {
        NOTE_ORDER.forEach(function (n) { names.push(n + octave) })
    }
    names.push('C8')

    const table = {}
    names.forEach(function (name) {
        const match = name.match(/^([A-G][#b]?)(\d)$/)
        const midi = 12 * (parseInt(match[2], 10) + 1) + SEMITONES[match[1]]
        table[name] = 440 * Math.pow(2, (midi - 69) / 12)
    })
    return table
}

const note = buildNoteTable()
