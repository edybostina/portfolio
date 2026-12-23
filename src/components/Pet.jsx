import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { MapContext } from '../memmap'
import { reducedMotion } from '../live'
import RockySprite from './RockySprite'
import { FEET, REST, applyPose, pose } from './rockyMoves'

// The pet. A small rock-shelled, five-limbed engineer, drawn as a homage to
// Rocky from Project Hail Mary, using rocky.jpeg as the visual reference.
// On this machine he is also pid 1.
//
// There is one of him and he lives on the page, not between its regions. He
// stands on real things (a rule, a diff, the top of the block diagram) and in
// each place does something that belongs there. When the reader moves on he
// comes after them: dropping in from above on the way down, jumping up from
// below on the way back. He holds on when the page rushes past, waves at a
// pointer that comes close, and falls asleep if nobody does anything.
// He can be picked up and thrown. He lands on whatever is under him; thrown off
// the screen, he climbs back.
//
// He only ever stands where there is nothing to read: see freeSpan().

const MID = 28 // the middle of the figure, from the sprite's left edge
const REACH = 38 // clear space he needs either side of it, props included
const TALL = 50 // and above the ground
const LOW = 40 // what a region's bottom padding offers on a phone; enough if he keeps his arms in
const SPEED = 38 // px per second, walking
const GRAVITY = 2400 // px per second squared, thrown
const HARD = 950 // px per second: any faster and he bounces

// Where he can stand, in page order. The ground is the element's top edge.
const PLACES = [
    { region: 'home', on: '.readout', act: 'wave', side: 'right', says: 'pid 1: init' },
    { region: 'perspicua', on: '.psp-top .bd', act: 'code', side: 'right', says: "you can't kill init" },
    { region: 'gsoc', on: '.gsoc-intro .diff', act: 'read', side: 'right', says: 'good. good. good.' },
    { region: 'gsoc', on: '.ledger', act: 'bump', side: 'middle', says: 'fist my bump' },
    { region: 'projects', on: '.project:nth-child(3)', act: 'game', side: 'middle', says: 'one more level' },
    { region: 'about', on: '.sched-body', act: 'guitar', side: 'middle', says: 'rocky is in the band' },
    { region: 'contact', on: '.tx svg', drop: 4, act: 'wave', side: 'middle', says: 'you write, question?' },
]
const PICKED = ['put down, question?', 'rocky is heavy rock', 'high. too high.']
const THROWN = ['why throw, question?', 'bad. bad. bad.', 'again! again!']
const LINES = ['amaze!', 'fist my bump', 'SIGKILL: ignored']

const between = (a, b) => a + Math.random() * (b - a)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// The widest stretch of [left, right] with no text or picture in the band he
// would fill, or null if there isn't room for him.
function freeSpan(region, surface, left, right, ground, tall = TALL) {
    const taken = []
    const add = r => {
        if (r.width && r.bottom > ground - tall && r.top < ground - 1) taken.push([r.left - 6, r.right + 6])
    }
    const words = document.createTreeWalker(region, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    while (words.nextNode()) {
        if (!words.currentNode.data.trim() || surface.contains(words.currentNode)) continue
        range.selectNodeContents(words.currentNode)
        for (const r of range.getClientRects()) add(r)
    }
    region.querySelectorAll('img, .btn, .copy-btn, .diff, .mini, .rx-log, .bd, .project').forEach(e => {
        if (e !== surface && !e.contains(surface) && !surface.contains(e)) add(e.getBoundingClientRect())
    })
    let best = null
    let from = left
    for (const [a, b] of [...taken.sort((p, q) => p[0] - q[0]), [right, right]]) {
        const to = Math.min(a, right)
        if (to - from >= REACH * 2 && (!best || to - from > best[1] - best[0])) best = [from, to]
        from = Math.max(from, b)
    }
    return best && [best[0] + REACH, best[1] - REACH]
}

// Every place that has room for him at this width, in document coordinates
// relative to the element he is positioned in. A region with none lends him
// its bottom edge, which is always clear.
function survey(host) {
    const o = host.getBoundingClientRect()
    const spots = []
    const measure = (place, region, surface, box, ground, tall) => {
        const span = freeSpan(region, surface, Math.max(box.left, o.left + 4), Math.min(box.right, o.right - 4), ground, tall)
        if (!span) return false
        const [lo, hi] = span.map(v => v - o.left)
        const x = place.side === 'right' ? hi : (lo + hi) / 2
        spots.push({ ...place, key: place.region + place.on, x, lo: Math.max(lo, x - 150), hi: Math.min(hi, x + 150), span: [lo, hi], y: ground - o.top })
        return true
    }
    const regions = [...new Set(PLACES.map(p => p.region))]
    for (const id of regions) {
        const region = document.getElementById(id)
        if (!region) continue
        const here = PLACES.filter(p => p.region === id)
        const found = here.filter(place => {
            const surface = region.querySelector(place.on)
            const box = surface?.getBoundingClientRect()
            return box?.width ? measure(place, region, surface, box, box.top + (place.drop || 0)) : false
        })
        // The edge also catches him when he is dropped, in any region.
        {
            const box = region.getBoundingClientRect()
            measure({ ...here[0], on: 'edge', side: 'right', net: found.length > 0 }, region, document.createElement('i'), { left: box.left + 12, right: box.right - 12 }, box.bottom - 3, LOW)
        }
    }
    return spots
}

export default function Pet() {
    const map = useContext(MapContext)
    const el = useRef(null)
    const [say, setSay] = useState(null)
    const hush = useRef(0)
    const clicks = useRef(0)
    // what survives a re-measure of the page
    const self = useRef({ key: null, x: 0, y: 0, dir: 1, act: 'stand', since: 0, until: 0, joints: { ...REST }, met: false })
    const spot = useRef(null)
    const startle = useRef(() => {})
    const carried = useRef(false) // the click that ends a drag is not a click

    const speak = useCallback(line => {
        setSay(line)
        clearTimeout(hush.current)
        hush.current = setTimeout(() => setSay(null), 2200)
    }, [])

    useEffect(() => {
        const node = el.current
        const host = node?.parentElement
        if (!node || !host) return
        const me = self.current
        const svg = node.querySelector('.rocky')
        const spots = survey(host)
        const still = reducedMotion()
        if (!spots.length) { node.hidden = true; me.key = null; return }

        let raf = 0
        let last = 0
        let drawn = 0
        let settled = 0
        let trip = null
        let hold = null // in the reader's hand
        let toss = null // on his own, after it
        const loose = () => trip || hold || toss
        let goal = null // where he is walking to
        let greet = 0
        let rush = { until: 0, v: 0 }
        let scroll = { y: window.scrollY, at: performance.now() }
        let touched = performance.now()
        let pointer = null

        const top = () => host.getBoundingClientRect().top + window.scrollY
        // the part of the page the reader can see; phones have a bar on top
        const view = () => {
            const from = window.scrollY - top()
            return [from + (window.innerWidth < 900 ? 44 : 0), from + window.innerHeight]
        }
        const inView = s => { const [a, b] = view(); return s.y - TALL > a && s.y < b }

        const place = () => {
            node.style.transform = `translate(${Math.round(me.x - MID)}px, ${Math.round(me.y - FEET)}px)`
            node.dataset.dir = me.dir
        }
        const start = (act, ms, now = performance.now()) => {
            me.act = act
            me.since = now
            me.until = now + ms
            node.dataset.act = act
        }

        // Go to a place. If he can be seen he hops there, otherwise he comes
        // in from whichever edge of the window he was left behind.
        const travel = (to, now) => {
            const [a, b] = view()
            const seen = me.key && me.y > a && me.y - TALL < b
            const down = !me.key || me.y < to.y
            const x = clamp(to.x, to.lo, to.hi)
            const from = seen ? [me.x, me.y] : [clamp(x + (x > host.clientWidth / 2 ? -110 : 110), 30, host.clientWidth - 40), down ? a - 10 : b + TALL]
            spot.current = to
            me.key = to.key
            me.dir = x >= from[0] ? 1 : -1
            const far = Math.hypot(x - from[0], to.y - from[1])
            trip = { from, to: [x, to.y], at: now, ms: clamp(320 + far * 0.6, 460, 900), fall: down && !seen, arc: 34 + Math.min(70, Math.abs(to.y - from[1]) * 0.12) }
            goal = null
            node.hidden = false
            start('fly', trip.ms, now)
        }
        const fly = now => {
            const p = Math.min(1, (now - trip.at) / trip.ms)
            const [[x0, y0], [x1, y1]] = [trip.from, trip.to]
            me.x = x0 + (x1 - x0) * p
            me.y = trip.fall ? y0 + (y1 - y0) * p * p : y0 + (y1 - y0) * p - trip.arc * 4 * p * (1 - p)
            place()
            if (p === 1) { trip = null; start('land', 170, now) }
        }

        // what next, once he has finished what he was doing
        const decide = now => {
            const s = spot.current
            if (me.act === 'land') {
                if (me.hurt) { me.hurt = false; return start('dizzy', 2200, now) }
                // the first time he sees you he says hello, wherever he is
                if (!me.met) { me.met = true; return start('wave', 1900, now) }
                return start(s.act, between(5000, 8000), now)
            }
            if (now - touched > 40000) return start('sleep', Infinity, now)
            const roll = Math.random()
            if (me.act !== s.act && roll < 0.65) return start(s.act, between(5000, 9000), now)
            if (roll < 0.8 && s.hi - s.lo > 40) {
                goal = between(s.lo, s.hi)
                me.dir = goal > me.x ? 1 : -1
                return start('walk', Infinity, now)
            }
            start('stand', between(1800, 3600), now)
        }

        const notice = now => {
            if (!pointer || now < greet || loose() || me.act === 'land' || me.act === 'sleep') return
            const r = node.getBoundingClientRect()
            const dx = pointer[0] - (r.left + MID)
            if (Math.hypot(dx, pointer[1] - (r.top + 24)) > 130) return
            greet = now + 9000
            goal = null
            me.dir = dx > 0 ? 1 : -1
            place()
            start('wave', 1500, now)
        }

        const tick = now => {
            raf = 0
            const dt = Math.min(50, now - last)
            last = now
            if (trip) fly(now)
            else if (hold) carry(dt)
            else if (toss) fall(dt, now)
            else {
                notice(now)
                if (me.act === 'walk' && goal !== null) {
                    const step = SPEED * (dt / 1000)
                    if (Math.abs(goal - me.x) <= step) { goal = null; me.until = 0 }
                    else { me.x += Math.sign(goal - me.x) * step; place() }
                }
                if (now >= me.until) decide(now)
            }
            // his joints move at 20 frames a second: he is pixel art, after all
            if (now - drawn > 48) {
                drawn = now
                const held = !loose() && now < rush.until
                const to = pose(held ? 'brace' : me.act, (now - me.since) / 1000)
                if (held) to.lean = clamp(rush.v * 3, -9, 9) * me.dir
                if (hold) to.spin = clamp(-hold.vx * 0.035, -50, 50)
                if (toss) to.spin = me.joints.spin = toss.spin
                const k = me.act === 'land' || trip ? 0.7 : 0.38
                for (const j in to) me.joints[j] += (to[j] - me.joints[j]) * k
                applyPose(svg, me.joints)
            }
            run()
        }
        const run = () => {
            if (still || raf || document.hidden || node.hidden) return
            if (loose() || (spot.current && inView(spot.current))) {
                raf = requestAnimationFrame(tick)
            } else last = performance.now()
        }

        // In the hand he hangs from the pointer and swings behind it.
        const carry = dt => {
            const o = host.getBoundingClientRect()
            const x = clamp(hold.at[0] - o.left + hold.off[0], MID, host.clientWidth - MID)
            const y = hold.at[1] - o.top + hold.off[1]
            if (dt) {
                const k = Math.min(1, dt / 60)
                hold.vx += ((x - me.x) / dt * 1000 - hold.vx) * k
                hold.vy += ((y - me.y) / dt * 1000 - hold.vy) * k
            }
            me.x = x
            me.y = y
            place()
        }
        // Thrown: gravity, the sides of the page, and whatever he comes down on.
        const fall = (dt, now) => {
            const s = dt / 1000
            const before = me.y
            toss.vy += GRAVITY * s
            me.x += toss.vx * s
            me.y += toss.vy * s
            toss.spin += toss.turn * s
            const right = host.clientWidth - MID
            if (me.x < MID || me.x > right) {
                me.x = clamp(me.x, MID, right)
                toss.vx *= -0.6
                toss.turn *= -0.6
            }
            const under = toss.vy > 0 && spots.filter(p => before <= p.y + 1 && me.y >= p.y && me.x > p.span[0] - REACH && me.x < p.span[1] + REACH).sort((p, q) => p.y - q.y)[0]
            if (under) {
                me.y = under.y
                if (toss.vy > HARD && toss.bounces < 2) {
                    toss.bounces++
                    toss.vy *= -0.36
                    toss.vx *= 0.6
                    toss.turn *= 0.5
                } else {
                    const x = clamp(me.x, ...under.span)
                    me.x = x
                    me.key = under.key
                    me.hurt = toss.bounces > 0
                    me.joints.spin = ((toss.spin % 360) + 540) % 360 - 180 // the short way up
                    spot.current = { ...under, lo: Math.max(under.span[0], x - 150), hi: Math.min(under.span[1], x + 150) }
                    toss = null
                    start('land', 200, now)
                    if (!inView(spot.current)) later(700) // thrown up out of sight: he comes back down
                }
            } else if (me.y - TALL > view()[1] + 40) {
                // off the bottom of the screen: give him a moment, he'll be back
                toss = null
                me.joints.spin = 0
                node.hidden = true
                later(700)
            }
            place()
        }
        const onGrab = e => {
            if (still || e.button) return
            const o = host.getBoundingClientRect()
            hold = { id: e.pointerId, from: [e.clientX, e.clientY], at: [e.clientX, e.clientY], off: [me.x - (e.clientX - o.left), me.y - (e.clientY - o.top)], vx: 0, vy: 0, lifted: false }
            node.setPointerCapture(e.pointerId)
        }
        const onDrag = e => {
            if (hold?.id !== e.pointerId) return
            hold.at = [e.clientX, e.clientY]
            if (hold.lifted || Math.hypot(e.clientX - hold.from[0], e.clientY - hold.from[1]) < 5) return
            hold.lifted = true
            trip = toss = goal = null
            spot.current = null
            me.key = null
            me.met = true
            me.joints.spin = 0
            start('held', Infinity)
            speak(PICKED[Math.floor(Math.random() * PICKED.length)])
            run()
        }
        const onDrop = e => {
            if (hold?.id !== e.pointerId) return
            const { lifted, vx, vy } = hold
            hold = null
            if (!lifted) return // a click: see poke()
            carried.current = true
            setTimeout(() => { carried.current = false }, 0)
            const fast = Math.hypot(vx, vy)
            toss = { vx: clamp(vx, -1700, 1700), vy: clamp(vy, -1700, 1700), spin: me.joints.spin, turn: fast > 500 ? clamp(vx * 0.7, -900, 900) : 0, bounces: 0 }
            greet = performance.now() + 6000
            start('tossed', Infinity)
            if (fast > 700) speak(THROWN[Math.floor(Math.random() * THROWN.length)])
            run()
        }

        // the reader has stopped somewhere: be there too, if there is a place
        const settle = () => {
            if (loose()) return
            const now = performance.now()
            if (!spot.current || !inView(spot.current)) {
                const [a, b] = view()
                const near = spots.filter(s => !s.net && inView(s)).sort((p, q) => Math.abs(p.y - (a + b) / 2) - Math.abs(q.y - (a + b) / 2))[0]
                if (near && still) {
                    spot.current = near
                    Object.assign(me, { key: near.key, x: near.x, y: near.y })
                    node.hidden = false
                    node.dataset.act = near.act
                    place()
                    applyPose(svg, pose(near.act, 0.1))
                } else if (near) travel(near, now)
            }
            last = now
            run()
        }
        const later = ms => { clearTimeout(settled); settled = setTimeout(settle, ms) }

        const awake = () => {
            touched = performance.now()
            if (me.act === 'sleep') start('amaze', 700)
        }
        const onScroll = () => {
            const now = performance.now()
            const v = (window.scrollY - scroll.y) / Math.max(8, now - scroll.at)
            scroll = { y: window.scrollY, at: now }
            if (Math.abs(v) > 1.2) rush = { until: now + 160, v }
            awake()
            run()
            later(150)
        }
        const onPointer = e => {
            pointer = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null
            awake()
        }
        const onAmaze = () => {
            if (!loose() && spot.current && !still) { goal = null; start('amaze', 1500) }
        }
        startle.current = onAmaze

        // carry on from where he was before the page was measured again
        spot.current = spots.find(s => s.key === me.key) || null
        if (spot.current) {
            me.x = clamp(me.x, spot.current.lo, spot.current.hi)
            me.y = spot.current.y
            if (me.act === 'fly' || me.act === 'walk') start('stand', 600)
            node.hidden = false
            place()
        } else {
            me.key = null
            node.hidden = true
        }
        // on a fresh page he waits for the machine behind him to finish booting
        later(me.met || still || window.scrollY > 200 ? 200 : 5200)

        node.addEventListener('pointerdown', onGrab)
        node.addEventListener('pointermove', onDrag)
        node.addEventListener('pointerup', onDrop)
        node.addEventListener('pointercancel', onDrop)
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('pointermove', onPointer, { passive: true })
        window.addEventListener('keydown', awake)
        window.addEventListener('pet:amaze', onAmaze)
        document.addEventListener('visibilitychange', settle)
        return () => {
            clearTimeout(settled)
            cancelAnimationFrame(raf)
            node.removeEventListener('pointerdown', onGrab)
            node.removeEventListener('pointermove', onDrag)
            node.removeEventListener('pointerup', onDrop)
            node.removeEventListener('pointercancel', onDrop)
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('pointermove', onPointer)
            window.removeEventListener('keydown', awake)
            window.removeEventListener('pet:amaze', onAmaze)
            document.removeEventListener('visibilitychange', settle)
        }
    }, [map, speak])

    const poke = () => {
        if (carried.current) return
        const n = clicks.current++
        speak(n % 2 ? LINES[(n >> 1) % LINES.length] : spot.current?.says)
        startle.current()
    }
    useEffect(() => () => clearTimeout(hush.current), [])

    return (
        <button type="button" className="pet" ref={el} onClick={poke} tabIndex={-1} aria-hidden="true" hidden>
            {say && <span className="pet-say">{say}</span>}
            <RockySprite className="rocky" width={76} height={48} />
            <svg className="pet-fx" viewBox="0 0 76 20" width="76" height="20" shapeRendering="crispEdges" focusable="false">
                <g data-prop="sleep">
                    <path d="M44 14H49L44 18H49" />
                    <path d="M52 8H56L52 11H56" />
                </g>
                <g data-prop="dizzy">
                    <path className="star" d="M16 6H18V8H20V10H18V12H16V10H14V8H16Z" />
                    <path className="star" d="M40 4H42V6H44V8H42V10H40V8H38V6H40Z" />
                </g>
                <g data-prop="guitar">
                    <path className="note" d="M50 6H55V8H52V15H48V12H50Z" />
                    <path className="note" d="M60 3H62V11H58V8H60Z" />
                </g>
            </svg>
        </button>
    )
}
