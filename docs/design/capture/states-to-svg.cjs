// 배포된 앱 화면을 편집할 수 있는 SVG로 바꾸고, 실제 화면과 비교한다.
// 사용: node screen-to-svg.cjs <SVG 저장 폴더> <비교 이미지 저장 폴더>
// 임시 프로필로 헤드리스 Edge를 열고, 끝나면 닫는다. GPS는 25km/h로 흉내 내고 카메라는 켜지 않는다.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn } = require('child_process')

const APP = 'https://aa8543aa.github.io/unprecedented/'
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const [svgDir, cmpDir] = process.argv.slice(2)
if (!svgDir || !cmpDir) throw new Error('usage: <svgDir> <compareDir>')
const W = 390
const H = 844
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const MOCK = `
  Object.defineProperty(navigator, 'geolocation', { value: {
    watchPosition(ok, fail) {
      const h = location.hash
      if (h.includes('nogps')) { setTimeout(() => fail && fail({ code: 1, message: 'denied', PERMISSION_DENIED: 1 }), 50); return 0 }
      const kmh = Number((h.match(/s=([0-9.]+)/) || [0, 25])[1])
      const send = () => ok({ timestamp: Date.now(), coords: { latitude: 37.5, longitude: 127, accuracy: 5, speed: kmh / 3.6 } })
      setTimeout(send, 50)
      return setInterval(send, 1000)
    },
    clearWatch(id) { clearInterval(id) },
  } })
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => new Promise(() => {})
`

// 페이지 안에서 실행: DOM → SVG
function toSvg(title, W, H) {
  const n = (v) => String(Math.round(v * 100) / 100)
  const esc = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const ctx = document.createElement('canvas').getContext('2d')
  const height = Math.max(H, Math.ceil(document.documentElement.scrollHeight))
  const defs = []
  const used = {}
  const uid = (name) => {
    used[name] = (used[name] || 0) + 1
    return used[name] === 1 ? name : `${name}-${used[name]}`
  }
  const color = (c, attr) => {
    const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c)
    if (!m) throw new Error('color ' + c)
    const a = m[4] === undefined ? 1 : Number(m[4])
    if (a === 0) return null
    const hex = '#' + [1, 2, 3].map((i) => Number(m[i]).toString(16).padStart(2, '0')).join('')
    return `${attr}="${hex}"` + (a < 1 ? ` ${attr}-opacity="${a}"` : '')
  }
  const metrics = (cs) => {
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const m = ctx.measureText('가A')
    return { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent }
  }
  const text = (str, x, baseline, cs) => {
    // 숫자용 글꼴에는 한글이 없으므로 한글이 있으면 Noto Sans KR로 적는다
    const num = /^"?Space Grotesk/.test(cs.fontFamily) && !/[가-힣]/.test(str)
    const family = num ? 'Space Grotesk' : 'Noto Sans KR'
    return `<text x="${n(x)}" y="${n(baseline)}" font-family="${family}" font-size="${parseFloat(cs.fontSize)}" font-weight="${cs.fontWeight}" ${color(cs.color, 'fill')}${cs.fontVariantNumeric === 'tabular-nums' ? ' style="font-variant-numeric: tabular-nums"' : ''}>${esc(str)}</text>`
  }
  // 이어진 글자 노드는 같은 줄이면 하나로 합친다
  const lines = (nodes) => {
    const out = []
    for (const node of nodes) {
      const r = document.createRange()
      const s = node.data
      for (let i = 0; i < s.length; i++) {
        r.setStart(node, i)
        r.setEnd(node, i + 1)
        const b = r.getClientRects()[0]
        if (!b || (b.width === 0 && /\s/.test(s[i]))) continue
        const last = out[out.length - 1]
        if (last && Math.abs(last.top - b.top) < 2) last.str += s[i]
        else out.push({ str: s[i], left: b.left, top: b.top, h: b.height })
      }
    }
    return out.filter((l) => l.str.trim())
  }
  const walk = (el, pad) => {
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') return ''
    const b = el.getBoundingClientRect()
    let body = ''
    if (el.tagName.toLowerCase() === 'svg') {
      const vb = el.viewBox.baseVal
      const inner = el.innerHTML
        .replace(/currentColor/g, color(cs.color, 'x').match(/"([^"]+)"/)[1])
        .replace(/\s*xmlns="[^"]*"/g, '')
      return `${pad}<g id="${uid('icon')}" transform="translate(${n(b.left)} ${n(b.top)}) scale(${n(b.width / vb.width)})">${inner}</g>\n`
    }
    const rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, b.width / 2, b.height / 2)
    const bg = color(cs.backgroundColor, 'fill')
    const bw = parseFloat(cs.borderTopWidth) || 0
    const bc = bw ? color(cs.borderTopColor, 'stroke') : null
    const isInput = el.tagName === 'INPUT'
    if (bg && !isInput)
      body += `${pad}  <rect x="${n(b.left)}" y="${n(b.top)}" width="${n(b.width)}" height="${n(b.height)}" rx="${n(rad)}" ${bg}/>\n`
    if (bc && !isInput)
      body += `${pad}  <rect x="${n(b.left + bw / 2)}" y="${n(b.top + bw / 2)}" width="${n(b.width - bw)}" height="${n(b.height - bw)}" rx="${n(Math.max(0, rad - bw / 2))}" fill="none" ${bc} stroke-width="${bw}"/>\n`
    if (isInput) {
      if (el.type === 'range') {
        const f = (Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min))
        const cy = b.top + b.height / 2
        const ac = cs.accentColor && cs.accentColor !== 'auto' ? cs.accentColor : cs.color
        body += `${pad}  <rect x="${n(b.left)}" y="${n(cy - 2)}" width="${n(b.width)}" height="4" rx="2" fill="#ffffff" fill-opacity="0.25"/>
`
        body += `${pad}  <rect x="${n(b.left)}" y="${n(cy - 2)}" width="${n(b.width * f)}" height="4" rx="2" ${color(ac, 'fill')}/>
`
        body += `${pad}  <circle cx="${n(b.left + b.width * f)}" cy="${n(cy)}" r="9" ${color(ac, 'fill')}/>
`
        return `${pad}<g id="${uid('slider')}">
${body}${pad}</g>
`
      }
      if (el.type !== 'number') throw new Error('input ' + el.type)
      const m = metrics(cs)
      const x = b.left + bw + parseFloat(cs.paddingLeft)
      body += `${pad}  ${text(el.value, x, b.top + b.height / 2 + (m.asc - m.desc) / 2, cs)}\n`
    }
    for (const c of el.childNodes) {
      if (c.nodeType === 1) body += walk(c, pad + '  ')
      else if (c.nodeType === 3 && c.previousSibling?.nodeType !== 3) {
        const run = [c]
        while (run[run.length - 1].nextSibling?.nodeType === 3)
          run.push(run[run.length - 1].nextSibling)
        const m = metrics(cs)
        for (const l of lines(run)) {
          // 앞 공백은 빼고 그만큼 오른쪽에서 시작한다
          const lead = l.str.length - l.str.trimStart().length
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
          const x = l.left + ctx.measureText(l.str.slice(0, lead)).width
          body += `${pad}  ${text(l.str.trim(), x, l.top + (l.h - m.asc - m.desc) / 2 + m.asc, cs)}\n`
        }
      }
    }
    if (!body) return ''
    let clip = ''
    if (cs.overflow === 'hidden' && rad > 0) {
      const id = `clip-${defs.length + 1}`
      defs.push(
        `    <clipPath id="${id}"><rect x="${n(b.left)}" y="${n(b.top)}" width="${n(b.width)}" height="${n(b.height)}" rx="${n(rad)}"/></clipPath>`,
      )
      clip = ` clip-path="url(#${id})"`
    }
    const name = (el.getAttribute('class') || '').split(' ')[0] || el.tagName.toLowerCase()
    return `${pad}<g id="${esc(uid(name))}"${clip}>\n${body}${pad}</g>\n`
  }
  const root = document.querySelector('main')
  const page = color(getComputedStyle(document.documentElement).backgroundColor, 'fill')
  const body = walk(root, '  ')
  return {
    height,
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}">\n` +
      `  <title>${esc(title)}</title>\n` +
      (defs.length ? `  <defs>\n${defs.join('\n')}\n  </defs>\n` : '') +
      `  <rect id="background" width="${W}" height="${height}" ${page}/>\n${body}</svg>\n`,
  }
}

// 페이지 안에서 실행: 두 PNG에서 눈에 띄게 다른 픽셀의 비율 (%)
async function diff(a, b) {
  const load = async (d) => {
    const i = new Image()
    i.src = 'data:image/png;base64,' + d
    await i.decode()
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d')
    c.drawImage(i, 0, 0)
    return { w: i.width, h: i.height, d: c.getImageData(0, 0, i.width, i.height).data }
  }
  const [x, y] = [await load(a), await load(b)]
  if (x.w !== y.w || x.h !== y.h) return `size ${x.w}x${x.h} vs ${y.w}x${y.h}`
  let k = 0
  for (let i = 0; i < x.d.length; i += 4)
    if (Math.max(...[0, 1, 2].map((j) => Math.abs(x.d[i + j] - y.d[i + j]))) > 48) k++
  return Math.round((k / (x.w * x.h)) * 1e4) / 100
}

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'svg-capture-'))
  const edge = spawn(
    EDGE,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )
  let ws
  try {
    const portFile = path.join(profile, 'DevToolsActivePort')
    for (let i = 0; !fs.existsSync(portFile); i++) {
      if (i > 60) throw new Error('browser did not start')
      await sleep(250)
    }
    await sleep(300)
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim()
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
    ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
    await new Promise((ok, no) => {
      ws.onopen = ok
      ws.onerror = no
    })
    let id = 0
    const wait = new Map()
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data)
      if (wait.has(m.id)) {
        wait.get(m.id)(m)
        wait.delete(m.id)
      }
    }
    const send = (method, params = {}) =>
      new Promise((ok, no) => {
        const i = ++id
        const t = setTimeout(() => no(new Error('timeout ' + method)), 20000)
        wait.set(i, (m) => {
          clearTimeout(t)
          m.error ? no(new Error(method + ' ' + m.error.message)) : ok(m.result)
        })
        ws.send(JSON.stringify({ id: i, method, params }))
      })
    const run = async (expression) => {
      const r = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      })
      if (r.exceptionDetails)
        throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
      return r.result.value
    }
    const call = (fn, ...args) => run(`(${fn})(${args.map((a) => JSON.stringify(a)).join(',')})`)
    const size = (height) =>
      send('Emulation.setDeviceMetricsOverride', {
        width: W,
        height,
        deviceScaleFactor: 2,
        mobile: true,
      })
    const shot = async () => (await send('Page.captureScreenshot', { format: 'png' })).data
    const fonts = 'document.fonts.ready.then(() => document.fonts.status)'

    await send('Page.enable')
    await send('Page.addScriptToEvaluateOnNewDocument', { source: MOCK })
    await size(H)

    const AGE5 = `(() => { const i = document.querySelector('#age'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '5'); i.dispatchEvent(new Event('input', { bubbles: true })); i.blur() })()`
    const T = (n) => Array(n).fill('.target__select')
    // [파일, 제목, 해시, 클릭/스크립트 순서]
    const screens = JSON.parse(process.env.SCREENS || 'null') || [
      ['01-setup', '주행 전 설정: 기본', 's=25', []],
      ['02-setup-age-error', '주행 전 설정: 나이 입력 오류', 's=25', ['!' + AGE5, '.setup__start']],
      ['03-ride', '주행 화면: 기본 (25km/h)', 's=25', ['.setup__start']],
      [
        '04-ride-range',
        '주행 화면: 최소~최대 (25km/h)',
        's=25',
        ['.setup__start', '.target__range'],
      ],
      ['05-ride-wet', '주행 화면: 젖은 노면 주의', 's=25', ['.setup__switch', '.setup__start']],
      ['06-ride-no-gps', '주행 화면: GPS를 쓸 수 없음, 속력 직접 입력', 'nogps', ['.setup__start']],
      ['07-ride-out-selected', '주행 화면: 자료 범위 밖 (고른 대상)', 's=110', ['.setup__start']],
      [
        '08-ride-out-some',
        '주행 화면: 자료 범위 밖 (일부 대상, 최소~최대)',
        's=70',
        ['.setup__start', '.target__range'],
      ],
      [
        '09-ride-out-all',
        '주행 화면: 자료 범위 밖 (모든 대상, 최소~최대)',
        's=250',
        ['.setup__start', '.target__range'],
      ],
      [
        '10-tone-low',
        '부상도 색: 낮음 (10km/h, 보행자)',
        's=10',
        ['.setup__start', '.target__select', '.target__select'],
      ],
      ['11-tone-mid', '부상도 색: 중간 (25km/h, 승용차)', 's=25', ['.setup__start']],
      ['12-tone-high', '부상도 색: 높음 (40km/h, 승용차)', 's=40', ['.setup__start']],
      ['13-tone-severe', '부상도 색: 심각 (60km/h, 승용차)', 's=60', ['.setup__start']],
    ]
    fs.mkdirSync(svgDir, { recursive: true })
    fs.mkdirSync(cmpDir, { recursive: true })
    for (const [name, title, hash, clicks] of screens) {
      await size(H)
      await send('Page.navigate', { url: APP + '#clear' })
      await sleep(1200)
      await run('localStorage.clear(); sessionStorage.clear()')
      await send('Page.navigate', { url: 'about:blank' })
      await sleep(200)
      await send('Page.navigate', { url: APP + '#' + hash })
      await sleep(2500)
      for (const sel of clicks) {
        if (sel.startsWith('!')) await run(sel.slice(1))
        else await call((s) => document.querySelector(s).click(), sel)
        await sleep(1800)
      }
      // 카메라를 흉내 내느라 나오는 안내는 실제 화면 상태가 아니므로 뺀다. 포커스 표시도 뺀다
      await run(
        `document.head.insertAdjacentHTML('beforeend', '<style>.camera__status{display:none!important}</style>'); document.activeElement.blur(); ${fonts}`,
      )
      await sleep(300)
      const families = await run(
        `[...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')).filter((f, i, a) => a.indexOf(f) === i).join(', ')`,
      )
      const { svg, height } = await call(toSvg, title, W, H)
      fs.writeFileSync(path.join(svgDir, name + '.svg'), svg)
      const facts = await run(
        `document.querySelector('main').innerText.replace(/\s+/g, ' ') + ' | ' + ((document.querySelector('.gauge') || {}).className || '')`,
      )
      if (height > H) {
        await size(height)
        await sleep(300)
      }
      const app = await shot()

      // 같은 글꼴을 불러온 페이지에 SVG를 그려 비교한다
      await run(
        `document.documentElement.style.background = 'none'; document.body.innerHTML = ${JSON.stringify(svg)}; document.querySelector('body > svg').style.display = 'block'; ${fonts}`,
      )
      await sleep(500)
      const drawn = await shot()
      const pct = await call(diff, app, drawn)
      fs.writeFileSync(path.join(cmpDir, name + '-app.png'), Buffer.from(app, 'base64'))
      fs.writeFileSync(path.join(cmpDir, name + '-svg.png'), Buffer.from(drawn, 'base64'))
      console.log(
        JSON.stringify({ name, height, bytes: svg.length, diffPct: pct, fonts: families, facts }),
      )
    }
    await send('Browser.close').catch(() => {})
  } finally {
    if (ws) ws.close()
    await sleep(500)
    edge.kill()
    await sleep(500)
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
    } catch (e) {
      console.log('profile not removed: ' + profile)
    }
  }
}
main().then(
  () => process.exit(0),
  (e) => {
    console.error(e)
    process.exit(1)
  },
)
