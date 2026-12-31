// Drawing helpers. Every frame is a pure function of t: no timers, CSS animation, Date.now or Math.random.
const NS = 'http://www.w3.org/2000/svg'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, q) => a + (b - a) * q
const out = x => 1 - (1 - x) ** 3                                     // arriving
const inn = x => x ** 3                                               // leaving
const io = x => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)     // travelling, wipes, camera
const back = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2         // small overshoot
const p = (t, start, dur, ease = out) => ease(clamp((t - start) / dur)) // progress 0..1
const during = (t, a, b, d = .2) => p(t, a, d) * (1 - p(t, b, d))       // visible between a and b
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

// Narration timing, written by tts.py into cues.js. Never hard-code seconds: ask for the word.
const L = i => CUES.lines[i]
const end = i => L(i).end
function W(i, word, nth = 0) {                                        // time a word is spoken in line i
  const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}+]/gu, '')
  const hit = L(i).words.filter(w => norm(w.w) === norm(word))[nth]
  if (!hit) throw Error(`word "${word}" is not in line ${i}: ${L(i).text}`)
  return hit.t
}

// svg nodes. put() sets a transform and opacity in one go.
const svg = document.body.appendChild(document.createElementNS(NS, 'svg'))
svg.setAttribute('width', 1920); svg.setAttribute('height', 1080)
function S(tag, attrs = {}, parent = svg) {
  const n = document.createElementNS(NS, tag)
  for (const k in attrs) k === 'text' ? (n.textContent = attrs[k]) : n.setAttribute(k, attrs[k])
  parent.appendChild(n); return n
}
const G = (parent = svg, attrs = {}) => S('g', attrs, parent)
const T = (text, x, y, size, attrs = {}, parent = svg) => S('text', {text, x, y, 'font-size': size, ...attrs}, parent)
function put(n, {x = 0, y = 0, s = 1, sx = s, sy = s, r = 0, o = 1, ox = 0, oy = 0} = {}) {
  n.setAttribute('transform', `translate(${x + ox} ${y + oy}) rotate(${r}) scale(${sx || 1e-4} ${sy || 1e-4}) translate(${-ox} ${-oy})`)
  n.style.opacity = o; n.style.visibility = o > .003 ? 'visible' : 'hidden'
}
function draw(path, q) {                                              // draw a stroke on, q 0..1
  const l = path._l || (path._l = path.getTotalLength())
  path.style.strokeDasharray = `${l} ${l + 9}`; path.style.strokeDashoffset = l * (1 - q); path.style.visibility = q > 0 ? 'visible' : 'hidden'
}
function along(path, q) { const l = path._l || (path._l = path.getTotalLength()); return path.getPointAtLength(l * q) }
const type = (n, s, q) => { n.textContent = s.slice(0, Math.round(clamp(q) * s.length)) }
