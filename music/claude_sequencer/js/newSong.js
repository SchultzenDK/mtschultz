// New Song: hold the bomb button to clear the sequencer.
// Depends on stop, setBpm, setSteps, selectWaveform, and stepEls from earlier files.

const NEW_SONG_HOLD_MS = 1800        // how long to hold before it explodes
const NEW_SONG_DEFAULT_BPM = 120
const NEW_SONG_DEFAULT_STEPS = 16
const EXPLOSION_MS = 450             // length of the boom animation

let holdStart = null                 // timestamp of the press, or null when not holding
let holdFrame = null                 // requestAnimationFrame id for the hold loop
let exploding = false

function clearAllNotes() {
    stepEls.forEach(function (el) {
        el.querySelectorAll('button').forEach(function (btn) { setNoteState(btn, 'off') })
    })
}

// Stops playback, clears every note, and resets tempo, length, and waveform.
function newSong() {
    stop()
    clearAllNotes()
    setBpm(NEW_SONG_DEFAULT_BPM)
    setSteps(NEW_SONG_DEFAULT_STEPS)
    selectWaveform(document.querySelector('.waveBtn[data-wave="sine"]'))
}

// Sets the button's look for a hold progress p from 0 (just pressed) to 1 (about to explode).
function renderHold(btn, p) {
    const shake = p * 4
    const dx = (Math.random() - 0.5) * 2 * shake
    const dy = (Math.random() - 0.5) * shake
    const angle = (Math.random() - 0.5) * 2 * p * 6    // up to ±6 degrees at full heat
    btn.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) rotate(' + angle + 'deg)'
    btn.style.borderColor = 'rgba(255, 30, 30, ' + (0.4 + 0.6 * p) + ')'
    btn.style.backgroundColor = 'rgba(255, 30, 30, ' + (0.12 + 0.5 * p) + ')'
    btn.style.boxShadow = '0 0 ' + (4 + 20 * p) + 'px rgba(255, 30, 30, ' + p + ')'
}

// Removes the hold styling so the CSS transition eases the button back to normal.
function resetButton(btn) {
    btn.classList.remove('holding')
    btn.style.transform = ''
    btn.style.borderColor = ''
    btn.style.backgroundColor = ''
    btn.style.boxShadow = ''
}

function tickHold(btn) {
    const p = Math.min(1, (performance.now() - holdStart) / NEW_SONG_HOLD_MS)
    if (p >= 1) {
        explode(btn)
        return
    }
    renderHold(btn, p)
    holdFrame = requestAnimationFrame(function () { tickHold(btn) })
}

function cancelHold(btn) {
    if (holdFrame !== null) cancelAnimationFrame(holdFrame)
    holdFrame = null
    holdStart = null
    // Skip this during an explosion. The boom animation owns the button then.
    if (!exploding) resetButton(btn)
}

function explode(btn) {
    if (holdFrame !== null) cancelAnimationFrame(holdFrame)
    holdFrame = null
    holdStart = null
    exploding = true

    resetButton(btn)
    newSong()

    btn.classList.add('boom')
    setTimeout(function () {
        btn.classList.remove('boom')
        exploding = false
    }, EXPLOSION_MS)
}

function bindNewSongButton() {
    const btn = $('newSongBtn')

    btn.addEventListener('pointerdown', function (e) {
        console.log("1");
        if (e.button !== 0 || exploding || holdStart !== null) return
        e.preventDefault()
        

        holdStart = performance.now()
        btn.classList.add('holding')
        // Capture keeps pointerup on this button even if the pointer slides off it.
        btn.setPointerCapture(e.pointerId)
        tickHold(btn)
    })

    btn.addEventListener('pointerup', function () { cancelHold(btn) })
    btn.addEventListener('pointercancel', function () { cancelHold(btn) })
}
