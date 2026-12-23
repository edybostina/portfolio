import React, { useCallback, useReducer, useRef, useState } from 'react'
import { reducedMotion, useInterval, useOnScreen } from '../live'

// Small live boxes for the project cards. Each does one real step of what its
// project does. They hold still until you point at (or tap) them.

// true while the pointer is over the box; a tap toggles it
function useHeld() {
    const [held, setHeld] = useState(false)
    return [held && !reducedMotion(), {
        onPointerEnter: e => { if (e.pointerType === 'mouse') setHeld(true) },
        onPointerLeave: e => { if (e.pointerType === 'mouse') setHeld(false) },
        onClick: e => { if (e.nativeEvent.pointerType !== 'mouse') setHeld(h => !h) },
    }]
}

const hex2 = n => n.toString(16).padStart(2, '0')

// ── aegis: the stream-cipher step. Plaintext XOR keystream = ciphertext. ──
const PT = [...'aegis'].map(c => c.charCodeAt(0))
const newKeystream = () => {
    const ks = new Uint8Array(PT.length)
    crypto.getRandomValues(ks)
    return [...ks]
}

export function Xor() {
    const [held, handlers] = useHeld()
    const [ks, setKs] = useState(() => PT.map((_, i) => (0x3c + i * 0x29) & 0xff))
    const next = useCallback(() => setKs(newKeystream()), [])
    useInterval(next, 700, held)

    return (
        <figure className="mini" aria-hidden="true" {...handlers}>
            <table className="mini-grid">
                <tbody>
                    <tr><th /><td>{[...'aegis'].map((c, i) => <span key={i}>{c}</span>)}</td></tr>
                    <tr><th>pt</th><td>{PT.map((b, i) => <span key={i}>{hex2(b)}</span>)}</td></tr>
                    <tr><th>ks</th><td>{ks.map((b, i) => <span key={i}>{hex2(b)}</span>)}</td></tr>
                    <tr className="mini-out"><th>ct</th><td>{PT.map((b, i) => <span key={i}>{hex2(b ^ ks[i])}</span>)}</td></tr>
                </tbody>
            </table>
            <figcaption>pt ^ keystream = ct</figcaption>
        </figure>
    )
}

// ── matrix-lib: one 1024x1024 multiply, before and after. Measured, to scale. ──
export function Speedup() {
    return (
        <figure className="mini mini-bars">
            <dl>
                <div><dt>naive</dt><dd><span style={{ '--w': 1 }} />1200 ms</dd></div>
                <div><dt>tuned</dt><dd><span style={{ '--w': 109 / 1200 }} />109 ms</dd></div>
            </dl>
            <figcaption>1024x1024 multiply, 11x</figcaption>
        </figure>
    )
}

// ── mos6502: five real opcodes running a counting loop. ──
//   $0600  A2 00     LDX #$00
//   $0602  E8        INX
//   $0603  8A        TXA
//   $0604  D0 FC     BNE $0602
//   $0606  4C 00 06  JMP $0600
const ROM = { 0x0600: 0xa2, 0x0601: 0x00, 0x0602: 0xe8, 0x0603: 0x8a, 0x0604: 0xd0, 0x0605: 0xfc, 0x0606: 0x4c, 0x0607: 0x00, 0x0608: 0x06 }
const nz = (p, v) => (p & ~0x82) | (v === 0 ? 0x02 : 0) | (v & 0x80)

function cpuStep(s) {
    const op = ROM[s.pc]
    switch (op) {
        case 0xa2: { const v = ROM[s.pc + 1]; return { ...s, x: v, p: nz(s.p, v), pc: s.pc + 2, cyc: s.cyc + 2, ins: `LDX #$${hex2(v)}` } }
        case 0xe8: { const v = (s.x + 1) & 0xff; return { ...s, x: v, p: nz(s.p, v), pc: s.pc + 1, cyc: s.cyc + 2, ins: 'INX' } }
        case 0x8a: return { ...s, a: s.x, p: nz(s.p, s.x), pc: s.pc + 1, cyc: s.cyc + 2, ins: 'TXA' }
        case 0xd0: {
            const off = ROM[s.pc + 1]
            const target = (s.pc + 2 + (off < 0x80 ? off : off - 0x100)) & 0xffff
            const taken = !(s.p & 0x02)
            return { ...s, pc: taken ? target : s.pc + 2, cyc: s.cyc + (taken ? 3 : 2), ins: `BNE $${target.toString(16).padStart(4, '0')}` }
        }
        default: { const target = ROM[s.pc + 1] | (ROM[s.pc + 2] << 8); return { ...s, pc: target, cyc: s.cyc + 3, ins: `JMP $${target.toString(16).padStart(4, '0')}` } }
    }
}

const FLAGS = 'NV-BDIZC'

// a few instructions in, so the still frame shows a loop under way
const START = Array.from({ length: 9 }).reduce(cpuStep, { a: 0, x: 0, y: 0, p: 0x24, pc: 0x0600, cyc: 0, ins: 'reset' })

export function Cpu6502() {
    const [held, handlers] = useHeld()
    const [s, step] = useReducer(cpuStep, START)
    useInterval(step, 320, held)

    return (
        <figure className="mini" aria-hidden="true" {...handlers}>
            <dl className="mini-regs">
                <div><dt>pc</dt><dd>{s.pc.toString(16).padStart(4, '0')}</dd></div>
                <div><dt>a</dt><dd>{hex2(s.a)}</dd></div>
                <div><dt>x</dt><dd>{hex2(s.x)}</dd></div>
                <div><dt>y</dt><dd>{hex2(s.y)}</dd></div>
            </dl>
            <p className="mini-flags">
                {[...FLAGS].map((f, i) => <span key={i} className={s.p & (0x80 >> i) ? 'is-set' : undefined}>{f}</span>)}
            </p>
            <p className="mini-ins">{s.ins}</p>
            <figcaption>{s.cyc} cycles</figcaption>
        </figure>
    )
}

// ── perspicua: a syscall crossing the bus in the block diagram. ──
const SYSCALLS = ['fork()', 'exec()', 'exit()', 'waitpid()']

export function SyscallBus() {
    const box = useRef(null)
    const visible = useOnScreen(box)
    // even ticks rest on the count, odd ticks show a call going through
    const [t, bump] = useReducer(n => n + 1, 0)
    useInterval(bump, 1300, visible && !reducedMotion())
    const call = t % 2 === 1 ? SYSCALLS[((t - 1) / 2) % SYSCALLS.length] : null

    return (
        <p className={`bd-bus${call ? ' is-call' : ''}`} ref={box}>
            {call ? <><span aria-hidden="true">{call}</span><span className="sr-only">47 syscalls</span></> : '47 syscalls'}
        </p>
    )
}
