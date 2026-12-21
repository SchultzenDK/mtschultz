// Welcome song: a 16-step loop loaded at startup so there's something to hear.
// Chords are held (long notes) for each bar of 4 steps.
// Melody is short notes an octave above. Each bar's first step has a melody note,
// which stops the previous chord from lingering into the next one.

const WELCOME_BPM = 140     // one step per beat, so a 16-step loop lasts about 9.6 seconds
const WELCOME_STEPS = 16    // must match the length of the pattern below

const WELCOME_CHORDS = [
    ['C4', 'E4', 'G4'],     // C
    ['A3', 'C4', 'E4'],     // Am
    ['F3', 'A3', 'C4'],     // F
    ['G3', 'B3', 'D4']      // G
]

const WELCOME_MELODY = [
    'E5', 'D5', 'C5', null,
    'C5', 'D5', 'E5', null,
    'A5', 'G5', 'F5', null,
    'D5', 'B4', 'G4', null
]

// Sets tempo and song length for the welcome song. Call after initSteps().
function applyWelcomeSettings() {
    setBpm(WELCOME_BPM)
    setSteps(WELCOME_STEPS)
}

// Fills the grid with the welcome song. Call after initSteps().
function loadWelcomeSong() {
    const missing = new Set()

    for (let s = 0; s < steps; s++) {
        const chord = WELCOME_CHORDS[Math.floor(s / 4) % WELCOME_CHORDS.length]
        const melody = WELCOME_MELODY[s]

        const wanted = new Map()
        chord.forEach(function (name) { wanted.set(name, 'long') })
        if (melody) wanted.set(melody, 'short')

        const found = new Set()
        stepEls[s].querySelectorAll('button').forEach(function (btn) {
            const kind = wanted.get(btn.textContent)
            if (kind) found.add(btn.textContent)
            setNoteState(btn, kind || 'off')
        })

        wanted.forEach(function (kind, name) {
            if (!found.has(name)) missing.add(name)
        })
    }

    if (missing.size > 0) {
        console.warn('Welcome song: no button for ' + Array.from(missing).join(', '))
    }
}
