// Shared playback and layout state.

let loopId = null                                        // interval id for the step timer
let play = false                                         // true while the song is running
let currentStep = 1                                      // 1-based step that plays next
let bpm = 60000 / Number($('bpmTxt').value)              // milliseconds per beat
let steps = parseInt($('stepsTxt').value, 10)            // number of steps in the song
let stepEls = []                                         // the step <div> elements, in order
