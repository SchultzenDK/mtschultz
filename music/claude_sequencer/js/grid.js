// Building the step grid: step labels and note buttons.

function makeLabel(text) {
    const span = document.createElement('span')
    span.className = 'stepLabel'
    span.textContent = text
    return span
}

function makeStep(n) {
    const step = document.createElement('div')
    step.className = 'stepButtons step' + n
    step.appendChild(makeLabel(n))

    Object.keys(note).forEach(function (name, j) {
        // Skip the first 34 entries, stop before index 119, and skip flats.
        if (j > 33 && j < 119 && name.indexOf('b') === -1) {
            const btn = document.createElement('button')
            btn.className = 'unselectedNote'
            btn.textContent = name
            step.appendChild(btn)
        }
    })

    step.appendChild(makeLabel(n))
    return step
}

// Adds steps numbered `from` through `to`, leaving existing steps untouched.
function addSteps(from, to) {
    const container = $('stepGrid')
    for (let n = from; n <= to; n++) {
        const el = makeStep(n)
        container.appendChild(el)
        stepEls.push(el)
    }
}

// Removes steps numbered `from` through the end.
function removeSteps(from) {
    for (let i = from - 1; i < stepEls.length; i++) {
        stepEls[i].remove()
    }
    stepEls.length = from - 1
}

// Counts selected notes (short or long) in steps numbered `fromStep` through the end.
function countSelectedNotes(fromStep) {
    let count = 0
    for (let i = fromStep - 1; i < stepEls.length; i++) {
        count += stepEls[i].querySelectorAll('.selectedNote, .longNote').length
    }
    return count
}

function initSteps() {
    $('stepGrid').innerHTML = ''
    stepEls = []
    addSteps(1, steps)
}

// ---------- Note state helpers ----------

// Returns 'short', 'long', or 'off' for a note button.
function noteState(btn) {
    if (btn.classList.contains('selectedNote')) return 'short'
    if (btn.classList.contains('longNote')) return 'long'
    return 'off'
}

function setNoteState(btn, state) {
    btn.classList.toggle('selectedNote', state === 'short')
    btn.classList.toggle('longNote', state === 'long')
    btn.classList.toggle('unselectedNote', state === 'off')
}

function isNoteButton(el) {
    return !!el && el.tagName === 'BUTTON' && el.closest('.stepButtons') !== null
}
