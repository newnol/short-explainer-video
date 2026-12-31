// node render.js sheet [t1,t2,...]   stills -> sheet.jpg, plus layout warnings
// node render.js full [out.mp4]      every frame + vo.wav + captions.srt -> mp4, plus stillness report
const {chromium} = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), {execFileSync, spawnSync} = require('child_process')
const [mode = 'sheet', arg] = process.argv.slice(2), page = process.env.PAGE || 'video.html', FPS = 30, dir = process.cwd()
const exe = process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {}
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], {stdio: 'inherit'})
async function open(b) {
  const pg = await b.newPage({viewport: {width: 1920, height: 1080}}); const errs = []
  pg.on('pageerror', e => errs.push(String(e)))
  await pg.goto('file://' + path.join(dir, page))
  await pg.evaluate(() => Promise.all(['Inter', 'Mono', 'News', 'Hand'].flatMap(f => ['400', '700'].map(w => document.fonts.load(`${w} 20px ${f}`, 'aạ')))))
  if (errs.length) throw Error(errs.join('\n')); return pg
}
const audit = t => { // what a viewer would trip over: tiny, clipped or colliding text
  R(t); const v = [], bad = []
  for (const n of document.querySelectorAll('text, [data-text]')) {
    const s = n.textContent.trim(); if (!s || getComputedStyle(n).visibility === 'hidden') continue
    let o = 1; for (let e = n; e && e.nodeType === 1; e = e.parentNode) o *= +getComputedStyle(e).opacity
    if (o < .9 || n.closest('[data-decor],[clip-path]')) continue
    const r = n.getBoundingClientRect(), m = n.getScreenCTM ? n.getScreenCTM() : {a: 1, b: 0}
    if (r.width < 8 || r.right < 0 || r.left > 1920 || r.bottom < 0 || r.top > 1080) continue
    const stack = document.elementsFromPoint(clamp(r.x + r.width / 2, 1, 1919), clamp(r.y + r.height / 2, 1, 1079)) // skip text hidden behind a later filled shape
    if (stack.some(e => /rect|path|polygon/.test(e.tagName) && n.compareDocumentPosition(e) & 4 && !/none|url/.test(e.getAttribute('fill')) && +getComputedStyle(e).opacity > .9 && !e.getAttribute('filter')?.includes('grain'))) continue
    const size = parseFloat(getComputedStyle(n).fontSize) * Math.hypot(m.a, m.b)
    if (size < 26) bad.push(`small text ${size.toFixed(0)}px: "${s}"`)
    if (r.left < 40 || r.right > 1880 || r.top < 30 || r.bottom > 1050) bad.push(`near or past the edge: "${s}"`)
    if (Math.abs(m.b) < .15) v.push([s, r]) // bounding boxes mean nothing for tilted text
  }
  v.forEach(([a, r], i) => v.slice(i + 1).forEach(([b, q]) => {
    const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)
    if (w > Math.max(6, .3 * Math.min(r.width, q.width)) && h > .35 * Math.min(r.height, q.height)) bad.push(`text overlaps: "${a}" / "${b}"`)
  })); return bad
}
;(async () => {
  const b = await chromium.launch(exe), first = await open(b), D = await first.evaluate(() => CUES.duration)
  if (mode === 'sheet') {
    const ts = arg ? arg.split(',').map(Number) : [...Array(16)].map((_, i) => +((i + .5) * D / 16).toFixed(2))
    fs.rmSync('sheet', {recursive: true, force: true}); fs.mkdirSync('sheet')
    for (const [i, t] of ts.entries()) { await first.evaluate(t => R(t), t); await first.screenshot({path: `sheet/${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90}) }
    ff(['-i', 'sheet/%02d.jpg', '-vf', `scale=800:-1,tile=2x${Math.ceil(ts.length / 2)}:padding=8`, '-frames:v', '1', 'sheet.jpg'])
    let prev = new Set(), seen = new Map() // a problem counts only if it lasts, so passing motion is ignored
    for (let t = 0; t < D; t += .25) { const now = new Set(await first.evaluate(audit, t)); for (const x of now) if (prev.has(x) && !seen.has(x)) seen.set(x, t); prev = now }
    console.log(`sheet.jpg at ${ts.join(', ')} s of ${D} s`); console.log(seen.size ? [...seen].map(([x, t]) => `  ${t.toFixed(2)}s  ${x}`).join('\n') : '  no layout warnings')
  } else {
    const n = Math.round(D * FPS), jobs = Math.min(4, os.cpus().length), o = arg || 'video.mp4'
    fs.rmSync('frames', {recursive: true, force: true}); fs.mkdirSync('frames')
    await Promise.all([...Array(jobs)].map(async (_, k) => { const pg = k ? await open(b) : first
      for (let i = k; i < n; i += jobs) { await pg.evaluate(t => R(t), i / FPS); await pg.screenshot({path: `frames/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95}) } }))
    const a = fs.existsSync('vo.wav'), s = fs.existsSync('captions.srt'), inp = ['-framerate', FPS, '-i', 'frames/%05d.jpg'], maps = ['-map', '0:v']
    if (a) { inp.push('-i', 'vo.wav'); maps.push('-map', '1:a', '-af', 'loudnorm=I=-16:TP=-1.5,aresample=48000,apad', '-c:a', 'aac', '-b:a', '192k') }
    if (s) { inp.push('-i', 'captions.srt'); maps.push('-map', `${a ? 2 : 1}:s`, '-c:s', 'mov_text', '-disposition:s:0', '0') }
    ff([...inp, ...maps, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-t', String(D), '-movflags', '+faststart', o].map(String))
    fs.rmSync('frames', {recursive: true})
    const log = spawnSync('ffmpeg', ['-i', o, '-vf', 'freezedetect=n=0.0005:d=0.7', '-an', '-f', 'null', '-']).stderr.toString()
    const still = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map(m => +m[1]), len = [...log.matchAll(/freeze_duration: ([\d.]+)/g)].map(m => +m[1])
    const tot = still.reduce((x, st, i) => x + (len[i] ?? D - st), 0)
    console.log(`${o}: ${D} s, audio ${a}, captions ${s}. Near-still ${(100 * tot / D).toFixed(0)}% of the time${still.length ? ': ' + still.map((st, i) => `${st.toFixed(1)}s for ${(len[i] ?? D - st).toFixed(1)}s`).join(', ') : ''}`)
  }
  await b.close()
})().catch(e => { console.error(e.message || e); process.exit(1) })
