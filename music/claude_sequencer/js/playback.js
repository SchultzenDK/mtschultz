// Playback: advances one step per beat and keeps the playing step highlighted.

// Plays the current step, then moves the highlight to the next step.
function tick() {
    if (play) {
        const desired = new Map()
        stepEls[currentStep - 1].querySelectorAll('.selectedNote, .longNote').forEach(function (btn) {
            desired.set(note[btn.textContent], btn.classList.contains('longNote'))
        })
        updateChord(desired)
    }

    // Clear the previous step (the last step when we wrap), then light up the current one.
    const prev = currentStep === 1 ? steps : currentStep - 1
    stepEls[prev - 1].classList.remove('playing')
    stepEls[currentStep - 1].classList.add('playing')

    currentStep++
    if (currentStep > steps) {
        currentStep = 1
    }
}

function start() {
    if (play) return
    play = true

    // The context can only be created or resumed from a user gesture, which this click is.
    ensureAudio().then(function () {
        // Stop may have been pressed while the context was waking up.
        if (!play || loopId !== null) return
        tick()
        loopId = setInterval(tick, bpm)
    })
}

function stop() {
    stepEls.forEach(function (el) { el.classList.remove('playing') })
    currentStep = 1
    clearInterval(loopId)
    loopId = null
    releaseAll(STOP_RELEASE_TIME)
    play = false
}
