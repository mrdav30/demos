const el = id => document.getElementById(id)
const seed = el('seed')
const buttons = [...document.querySelectorAll('[data-mode]')]
const labels = { baseline: 'No pot', shared: 'Shared RNG', split: 'Separate RNGs' }

async function start() {
  const response = await fetch('examples.json')
  if (!response.ok) throw new Error('Missing seed data')
  const runs = await response.json()
  const params = new URLSearchParams(location.search)
  const selected = params.get('mode')
  let mode = buttons.some(b => b.dataset.mode === selected) ? selected : 'shared'
  for (const run of runs) {
    const value = String(run.seed)
    seed.add(new Option(value, value, false, params.get('seed') === value))
  }

  function draw(updateLink = false) {
    const run = runs.find(r => String(r.seed) === seed.value)
    const a = run.baseline, b = run[mode]
    const diff = b.floors.filter((n, i) => n !== a.floors[i]).length
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
    }
    for (const [id, variant] of [['original', 'baseline'], ['current', mode]]) {
      const shot = run[variant]
      const image = el(id)
      image.src = '../art/' + run.seed + '-' + variant + '.webp'
      image.alt = (shot.color ? 'Pot color ' + shot.color : 'No pot') +
        '. Tower heights in floors, left to right, ' + shot.floors.join(', ') + '.'
    }
    el('label').textContent = labels[mode]
    el('score').textContent = diff + ' of 5 heights changed'
    el('score').classList.toggle('match', !diff)
    el('explain').textContent = {
      baseline: 'Both streets use seed ' + run.seed + '. The first tower gets the first number, ' + a.floors[0] + '.',
      shared: 'The pot took ' + b.color + ' for its color. The first tower got ' + b.floors[0] +
        ' instead of ' + a.floors[0] + '. Every tower moved one draw along the sequence.',
      split: 'The pot drew color ' + b.color + ' from its own generator. The first tower kept ' +
        a.floors[0] + ' floors, and the rest of the skyline stayed put.'
    }[mode]
    if (updateLink) history.replaceState(null, '', '?seed=' + run.seed + '&mode=' + mode)
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      mode = button.dataset.mode
      draw(true)
    })
  }
  seed.addEventListener('change', () => draw(true))
  draw()
}

start().catch(() => {
  seed.disabled = true
  buttons.forEach(button => { button.disabled = true })
  el('explain').textContent = 'The seed data could not load. Refresh the page to try again.'
})
