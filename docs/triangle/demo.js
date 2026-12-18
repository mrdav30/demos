const byId = id => document.getElementById(id)
const slider = byId('progress')
const play = byId('play')
const buttons = [...document.querySelectorAll('[data-laps]')]
const corners = [[60, 255], [500, 255], [280, 35]]
const diagonal = Math.hypot(220, 220)
const lengths = [440, diagonal, diagonal]
const perimeter = 440 + 2 * diagonal
let laps = new URLSearchParams(location.search).get('laps') === '1' ? 1 : 2
let frame = null

function draw() {
  const progress = Number(slider.value) / 100
  const turns = Math.floor(progress)
  const edge = turns % 3
  const a = corners[edge], b = corners[(edge + 1) % 3]
  const position = a.map((v, i) => v + (b[i] - v) * (progress - turns))
  const distance = lengths.slice(0, edge).reduce((sum, x) => sum + x, 0) +
    lengths[edge] * (progress - turns)
  const lap = Math.floor(progress / 3)
  for (const [i, id] of ['first', 'second'].entries()) {
    const length = i < lap ? perimeter : i === lap ? distance : 0
    byId(id).style.visibility = length ? 'visible' : 'hidden'
    byId(id).style.strokeDasharray = length + ' ' + (perimeter + 1)
  }
  byId('dot').setAttribute('transform', 'translate(' + position.join(' ') + ')')
  byId('dot').setAttribute('fill', progress > 3 ? '#b18aff' : '#45f3d0')
  byId('step').textContent = turns + (turns === 1 ? ' left turn' : ' left turns')
  byId('path').textContent = 'ABCABCA'.slice(0, turns + 1)
  slider.setAttribute('aria-valuetext', turns + ' of ' + laps * 3 + ' edges completed')
}

function pause() {
  if (frame !== null) cancelAnimationFrame(frame)
  frame = null
  play.textContent = Number(slider.value) === Number(slider.max) ? '▶ Replay' : '▶ Trace'
}

function select(count) {
  laps = count
  slider.max = String(laps * 300)
  slider.value = slider.max
  pause()
  buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.laps) === laps)))
  byId('score').textContent = laps === 1 ? 'One lap passes both checks.' : 'Two laps fool the turn check.'
  byId('score').classList.toggle('match', laps === 1)
  byId('explain').textContent = laps === 1
    ? 'Three left turns, one uphill edge. The dot has gone around once.'
    : 'Six left turns, two uphill edges. The dot crossed the same three edges twice.'
  draw()
}

function trace() {
  if (frame !== null) return pause()
  if (slider.value === slider.max) slider.value = '0'
  const offset = Number(slider.value)
  const start = performance.now()
  play.textContent = 'Ⅱ Pause'
  function tick(now) {
    slider.value = String(Math.min(Number(slider.max), offset + Math.max(0, now - start) / 9))
    draw()
    if (slider.value === slider.max) return pause()
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

play.addEventListener('click', trace)
slider.addEventListener('input', () => { pause(); draw() })
for (const button of buttons) {
  button.addEventListener('click', () => {
    select(Number(button.dataset.laps))
    history.replaceState(null, '', '?laps=' + laps)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) trace()
  })
}
select(laps)
