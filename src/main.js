import './style.css'
import { createClient } from '@supabase/supabase-js'
import { QUESTIONS, QUALIFY_THRESHOLD } from './questions.js'

// ── CONFIG ──
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn("[QM] Supabase keys missing — DB writes disabled.")
}

const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null

const SLOTS = [
  { id: 'SLOT_A', label: 'Úterý',      time: '09:00' },
  { id: 'SLOT_B', label: 'Čtvrtek',    time: '14:00' },
  { id: 'SLOT_C', label: 'Individuálně', time: 'dle dohody' },
]

// ── STATE MACHINE ──
// Valid screens: entry → bant → decision → qualified|disqualified → success → thankyou
const state = {
  screen: 'entry',
  bantIndex: 0,   // current question index
  answers: {},    // { [questionId]: optionKey }
  score: 0,
  goldUnlocked: false,
  contact: { name: '', email: '' }
}

const app = document.querySelector('#app')

// ── THEME ──
function applyTheme(gold) {
  if (gold === state.goldUnlocked) return
  state.goldUnlocked = gold

  if (gold) {
    // Flash overlay
    const flash = document.createElement('div')
    flash.className = 'gold-flash'
    document.body.appendChild(flash)
    setTimeout(() => flash.remove(), 900)

    document.body.classList.add('theme-gold')
    if (cursor) cursor.style.background = '#D4AF37'
  } else {
    document.body.classList.remove('theme-gold')
  }
}

// ── TRANSITION (micro glitch) ──
function transition(nextScreen, patch = {}) {
  if (window.gtag) window.gtag('event', 'screen_view', { screen_name: nextScreen })

  document.body.style.filter = 'brightness(1.08)'
  setTimeout(() => { document.body.style.filter = '' }, 60)

  Object.assign(state, patch, { screen: nextScreen })
  render()
}

// ── RENDER ROUTER ──
function render() {
  const screens = { entry, bant, decision, qualified, disqualified, success, thankyou }
  app.innerHTML = ''
  screens[state.screen]?.()
}

// ── SCREENS ──

function entry() {
  mount(`
    <div class="screen">
      <div class="overline">QM — Strategic Diagnostic</div>
      <h1 class="heading-qm">Ověření&nbsp;spolupráce</h1>
      <p class="subtext">Krátký kvalifikační proces pro zjištění vzájemné shody před prvním setkáním.</p>
      <button id="start-btn" class="cta-btn">Zahájit protokol →</button>
    </div>
  `)
  on('start-btn', 'click', () => transition('bant', { bantIndex: 0, score: 0, answers: {}, goldUnlocked: false }))
}

function bant() {
  const q = QUESTIONS[state.bantIndex]
  const progress = ((state.bantIndex) / QUESTIONS.length) * 100

  mount(`
    <div class="screen">
      <div class="progress-track"><div class="progress-fill" style="width: ${progress}%"></div></div>
      <div class="overline">${q.label}</div>
      <h1 class="heading-qm">${q.text}</h1>
      <div class="options-list">
        ${q.opts.map(o => `
          <button class="opt-btn q-opt" data-key="${o.key}" data-score="${o.score}">
            <span class="opt-key">${o.key}</span>
            <span>${o.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `)

  document.querySelectorAll('.q-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      const key   = btn.dataset.key
      const score = parseInt(btn.dataset.score)

      // Gold Easter Egg: budget question + top tier
      if (q.goldTrigger && key === q.goldTrigger) {
        applyTheme(true)
      }

      const newScore   = state.score + score
      const newAnswers = { ...state.answers, [q.id]: key }

      if (state.bantIndex < QUESTIONS.length - 1) {
        transition('bant', { bantIndex: state.bantIndex + 1, score: newScore, answers: newAnswers })
      } else {
        transition('decision', { score: newScore, answers: newAnswers })
      }
    })
  })
}

function decision() {
  mount(`
    <div class="screen">
      <div class="overline">Vyhodnocení</div>
      <h1 class="heading-qm">Analyzuji data…</h1>
      <div class="analysis-log" id="alog"></div>
    </div>
  `)

  const steps = [
    "Verifikace rozpočtových parametrů…",
    "Kontrola rozhodovací autority…",
    "Mapování časového horizontu…",
    "Výpočet synergického koeficientu…"
  ]

  const container = document.getElementById('alog')
  let i = 0

  const tick = setInterval(() => {
    if (i < steps.length) {
      const p = document.createElement('p')
      p.className = 'log-entry'
      p.style.animationDelay = `${i * 0.08}s`
      p.textContent = steps[i]
      container.appendChild(p)
      i++
    } else {
      clearInterval(tick)
      setTimeout(() => {
        transition(state.score >= QUALIFY_THRESHOLD ? 'qualified' : 'disqualified')
      }, 600)
    }
  }, 480)
}

function qualified() {
  mount(`
    <div class="screen">
      <div class="overline">Status — Pozitivní shoda</div>
      <h1 class="heading-qm">Přístup udělen</h1>
      <p class="subtext">Váš profil odpovídá parametrům spolupráce. Pro rezervaci konzultace prosím vyplňte kontaktní údaje.</p>
      <div class="input-group">
        <label class="input-label" for="inp-name">Jméno a příjmení</label>
        <input type="text"  id="inp-name"  class="qm-input" placeholder="Jan Novák" autocomplete="name">
        <label class="input-label" for="inp-email" style="margin-top:8px;">Firemní e-mail</label>
        <input type="email" id="inp-email" class="qm-input" placeholder="jan@firma.cz" autocomplete="email">
        <button id="lead-btn" class="cta-btn">Vybrat termín →</button>
      </div>
    </div>
  `)

  on('lead-btn', 'click', () => {
    const name  = document.getElementById('inp-name').value.trim()
    const email = document.getElementById('inp-email').value.trim()
    if (name.length > 1 && email.includes('@') && email.includes('.')) {
      transition('success', { contact: { name, email } })
    } else {
      const btn = document.getElementById('lead-btn')
      btn.textContent = 'Vyplňte prosím oba údaje'
      btn.style.opacity = '0.5'
      setTimeout(() => { btn.textContent = 'Vybrat termín →'; btn.style.opacity = '' }, 2000)
    }
  })

  // Enter key submits
  document.querySelectorAll('.qm-input').forEach(inp => {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('lead-btn')?.click()
    })
  })
}

function success() {
  mount(`
    <div class="screen">
      <div class="overline">Fase — Plánování</div>
      <h1 class="heading-qm">Vyberte termín</h1>
      <p class="subtext">Zvolte preferované časové okno pro úvodní konzultaci.</p>
      <div class="slots-grid">
        ${SLOTS.map(s => `
          <div class="slot-item" data-id="${s.id}">
            <span class="slot-label">${s.label}</span>
            <span class="slot-time">${s.time}</span>
          </div>
        `).join('')}
      </div>
      <p class="status-log" id="status-log">Čekám na výběr</p>
    </div>
  `)

  document.querySelectorAll('.slot-item').forEach(item => {
    item.addEventListener('click', async () => {
      const log    = document.getElementById('status-log')
      const slotId = item.dataset.id

      // Disable all slots during save
      document.querySelectorAll('.slot-item').forEach(el => el.style.pointerEvents = 'none')

      log.textContent = 'Přenáším data do systému…'
      log.className = 'status-log'

      if (supabase) {
        const { error } = await supabase.from('leads').insert([{
          name:                 state.contact.name,
          email:                state.contact.email,
          score:                state.score,
          answers:              state.answers,
          gold_unlocked:        state.goldUnlocked,
          appointment_preference: slotId,
          created_at:           new Date().toISOString()
        }])

        if (error) {
          log.textContent = 'Chyba synchronizace — zkuste znovu'
          log.className = 'status-log error'
          document.querySelectorAll('.slot-item').forEach(el => el.style.pointerEvents = '')
          return
        }
      } else {
        // Dev mode: simulate latency
        await new Promise(r => setTimeout(r, 600))
      }

      log.textContent = 'Data úspěšně přenesena'
      log.className = 'status-log success'
      setTimeout(() => transition('thankyou'), 500)
    })
  })
}

function thankyou() {
  mount(`
    <div class="screen" style="text-align:center;">
      <div class="overline" style="justify-content:center;">
        <span class="pulse-dot"></span>Připojení aktivní
      </div>
      <h1 class="heading-qm" style="margin-bottom:12px;">Hotovo.</h1>
      <p class="subtext" style="margin-bottom:0;">Data jsou v systému. Potvrzení a detaily konzultace obdržíte e-mailem.</p>

      <div class="contact-footer" style="text-align:left;">
        <a href="tel:+420721467555"       class="contact-link">+420 721 467 555</a>
        <a href="mailto:hello@quietmodule.cz" class="contact-link">hello@quietmodule.cz</a>
      </div>

      <button id="reset-btn" class="cta-btn" style="margin-top:40px; opacity:0.25; background:transparent; border:1px solid var(--border); color:var(--ink-dim); font-size:9px; letter-spacing:0.22em;">
        Ukončit session
      </button>
    </div>
  `)
  on('reset-btn', 'click', () => window.location.reload())
}

function disqualified() {
  mount(`
    <div class="screen">
      <div class="overline">Výsledek — Nesoulad</div>
      <h1 class="heading-qm">Momentálně mimo záběr</h1>
      <p class="dis-note">Na základě analýzy se aktuálně nepřekrývají vaše potřeby s naší kapacitou a zaměřením. To se může změnit.</p>
      <button onclick="window.location.reload()" class="cta-btn">Spustit znovu</button>
    </div>
  `)
}

// ── UTILS ──
function mount(html) { app.innerHTML = html }
function on(id, ev, fn) { document.getElementById(id)?.addEventListener(ev, fn) }

// ── CURSOR (Desktop only) ──
let cursor = null
if (window.matchMedia('(pointer: fine)').matches) {
  cursor = document.createElement('div')
  cursor.id = 'cursor'
  document.body.appendChild(cursor)
  cursor.style.display = 'block'

  let mx = -20, my = -20
  let cx = -20, cy = -20
  let raf

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY })

  const moveCursor = () => {
    cx += (mx - cx) * 0.18
    cy += (my - cy) * 0.18
    cursor.style.transform = `translate(${cx - 4}px, ${cy - 4}px)`
    raf = requestAnimationFrame(moveCursor)
  }
  moveCursor()
}

// ── BOOT ──
render()