// Settings controls: BPM, song length, and the waveform picker.

const MIN_BPM = 1
const MAX_BPM = 999
const DRAG_THRESHOLD_PX = 3     // movement before a press counts as a drag
const BPM_PX_PER_UNIT = 2       // pixels dragged per BPM
const STEPS_PX_PER_UNIT = 12    // pixels dragged per step

// Fewest steps allowed: up to and including the last step that has a note.
function minSteps() {
    for (let s = steps; s >= 1; s--) {
        if (countSelectedNotes(s) > 0) return s
    }
    return 1
}

// Sets BPM. Playback stops only when the value actually changes.
function setBpm(requested) {
    const current = Math.round(60000 / bpm)
    const target = isFinite(requested)
        ? Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(requested)))
        : current

    if (target !== current) {
        if (play) stop()
        bpm = 60000 / target
    }
    $('bpmTxt').value = target
}

// Sets song length. Steps are never removed below the last step with notes.
function setSteps(requested) {
    const target = Math.max(minSteps(), isFinite(requested) ? Math.round(requested) : steps)

    if (target !== steps) {
        if (play) stop()
        if (target > steps) {
            addSteps(steps + 1, target)
        } else {
            removeSteps(target + 1)
        }
        steps = target
    }
    $('stepsTxt').value = steps
}

// Drag left or right on a text box to change its number.
// A press that doesn't move still focuses the box so it can be typed in.
function bindDragAdjust(input, pxPerUnit, getValue, applyValue) {
    let press = null
    input.style.cursor = 'ew-resize'

    input.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return
        press = { x: e.clientX, id: e.pointerId, startValue: getValue(), dragging: false }
    })

    input.addEventListener('pointermove', function (e) {
        if (!press) return
        const dx = e.clientX - press.x

        if (!press.dragging) {
            if (Math.abs(dx) < DRAG_THRESHOLD_PX) return
            press.dragging = true
            input.setPointerCapture(press.id)
            input.blur()
            window.getSelection().removeAllRanges()
        }
        applyValue(press.startValue + Math.round(dx / pxPerUnit))
    })

    function endPress() { press = null }
    input.addEventListener('pointerup', endPress)
    input.addEventListener('pointercancel', endPress)
}

// Pressing Enter in a text box commits what was typed.
function blurOnEnter(input) {
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') input.blur()
    })
}

function selectWaveform(btn) {
    $('wave').value = btn.dataset.wave

    document.querySelectorAll('.waveBtn').forEach(function (other) {
        other.setAttribute('aria-pressed', other === btn ? 'true' : 'false')
    })

    setWaveform(btn.dataset.wave)   // updates any notes that are sounding
}

function bindControls() {
    $('startBtn').addEventListener('click', start)
    $('stopBtn').addEventListener('click', stop)

    $('bpmTxt').addEventListener('change', function () { setBpm(Number($('bpmTxt').value)) })
    $('stepsTxt').addEventListener('change', function () { setSteps(parseInt($('stepsTxt').value, 10)) })
    blurOnEnter($('bpmTxt'))
    blurOnEnter($('stepsTxt'))

    bindDragAdjust($('bpmTxt'), BPM_PX_PER_UNIT,
        function () { return Math.round(60000 / bpm) }, setBpm)
    bindDragAdjust($('stepsTxt'), STEPS_PX_PER_UNIT,
        function () { return steps }, setSteps)

    document.querySelectorAll('.waveBtn').forEach(function (btn) {
        btn.addEventListener('click', function () { selectWaveform(btn) })
    })
}
