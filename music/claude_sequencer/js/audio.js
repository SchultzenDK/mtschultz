// Web Audio: one context, a master bus, and one oscillator + gain per sounding note.

const ATTACK_TIME = 0.03          // fade-in for a new note (seconds)
const CHORD_RELEASE_TIME = 0.03   // fade-out when a note leaves a step
const STOP_RELEASE_TIME = 0.05    // fade-out when stopping
const VOICE_LEVEL = 0.2           // fixed level per note; the compressor handles chord sums

let ac = null                     // AudioContext, created on first Start
let master = null                 // master bus, goes to the speakers

// Sounding notes keyed by frequency: { gain, osc, long }.
// `long` means the note is held into the next step if that step also has only long notes.
const voices = new Map()

// Creates the context on first use. Must run from a user gesture (the Start click).
// Returns a promise that resolves once the context is running.
function ensureAudio() {
    if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)()

        // Stops loud chords from clipping.
        master = ac.createDynamicsCompressor()
        master.threshold.value = -10
        master.knee.value = 6
        master.ratio.value = 12
        master.attack.value = 0.003
        master.release.value = 0.1
        master.connect(ac.destination)
    }
    return ac.state === 'running' ? Promise.resolve() : ac.resume()
}

// Ramps a gain param to `to` over `time` seconds, starting from its current value.
// Used for releases only: the attack is scheduled once in startVoice and never re-anchored,
// because re-anchoring during the attack made Firefox skip the fade-in.
function rampGain(param, to, time) {
    const now = ac.currentTime
    param.cancelScheduledValues(now)
    param.setValueAtTime(param.value, now)
    param.linearRampToValueAtTime(to, now + time)
}

function startVoice(freq, long) {
    const now = ac.currentTime

    const gain = ac.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(VOICE_LEVEL, now + ATTACK_TIME)
    gain.connect(master)

    const osc = ac.createOscillator()
    osc.type = $('wave').value
    osc.frequency.value = freq
    osc.connect(gain)
    osc.start(now)

    voices.set(freq, { gain: gain, osc: osc, long: long })
}

// Fades a voice out over `fade` seconds, then stops its oscillator.
function releaseVoice(v, fade) {
    rampGain(v.gain.gain, 0, fade)
    try { v.osc.stop(ac.currentTime + fade) } catch (e) { /* already stopped */ }
}

function releaseAll(fade) {
    voices.forEach(function (v) { releaseVoice(v, fade) })
    voices.clear()
}

function setWaveform(type) {
    voices.forEach(function (v) { v.osc.type = type })
}

// Brings the sounding notes in line with the step that is now playing.
// `desired` maps frequency -> isLong for every note in the step.
function updateChord(desired) {
    if (desired.size === 0) {
        releaseAll(CHORD_RELEASE_TIME)
        return
    }

    // A long note can carry into this step only if every note here is long.
    const allLong = Array.from(desired.values()).every(Boolean)

    const stale = []
    voices.forEach(function (v, freq) {
        if (desired.has(freq)) {
            // Short notes retrigger on every step. A long note stays sounding
            // only if it was already long, otherwise it restarts as the new type.
            if (!desired.get(freq) || !v.long) stale.push(freq)
        } else if (!(v.long && allLong)) {
            // Not in this step, and not carried over: fade it out at the boundary.
            stale.push(freq)
        }
    })

    stale.forEach(function (freq) {
        releaseVoice(voices.get(freq), CHORD_RELEASE_TIME)
        voices.delete(freq)
    })

    desired.forEach(function (isLong, freq) {
        if (!voices.has(freq)) startVoice(freq, isLong)
    })
}
