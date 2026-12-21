// Drag selection on the note grid. Pointer events cover mouse and touch.
// Left button drags short notes, right button drags long notes.
// The first button pressed decides whether the drag sets or clears notes.

let dragging = false
let dragType = 'short'     // 'short' (left button) or 'long' (right button)
let dragEnable = true      // true = this drag sets notes, false = this drag clears them

// Applies the current drag to one button.
function applyDrag(btn) {
    if (dragEnable) {
        setNoteState(btn, dragType)
    } else if (noteState(btn) === dragType) {
        setNoteState(btn, 'off')
    }
}

function endDrag() {
    dragging = false
}

function bindDragSelection() {
    const grid = $('stepGrid')

    grid.addEventListener('pointerdown', function (e) {
        const btn = e.target
        if (!isNoteButton(btn)) return
        if (e.button !== 0 && e.button !== 2) return

        e.preventDefault()
        dragType = e.button === 2 ? 'long' : 'short'
        dragEnable = noteState(btn) !== dragType
        dragging = true
        applyDrag(btn)
    })

    document.addEventListener('pointermove', function (e) {
        if (!dragging) return

        // elementFromPoint keeps working for touch, where events stay on the element the touch started on.
        const el = document.elementFromPoint(e.clientX, e.clientY)
        if (isNoteButton(el)) applyDrag(el)
    })

    document.addEventListener('pointerup', endDrag)
    document.addEventListener('pointercancel', endDrag)

    // Stop the browser's right-click menu from appearing over the grid.
    grid.addEventListener('contextmenu', function (e) { e.preventDefault() })
}
