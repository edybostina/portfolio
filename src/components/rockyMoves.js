// Everything below is in the reference's 100-unit grid; the whole figure is
// then halved into the 76x48 sprite.
//
// In the reference he floats, so his feet end at three different heights and
// the near leg is drawn much larger than the others. On the page he stands on
// a line, so each leg is fitted once to one ground level: the near leg is
// scaled down about its hip and the middle leg is raised a touch.
const GROUND = 85
const HIP = { left: [31, 47], middle: [36, 56], right: [68, 46] }
const FIT = {
    left: `translate(${HIP.left[0]} ${HIP.left[1]}) scale(.86) translate(${-HIP.left[0]} ${-HIP.left[1]})`,
    middle: 'translate(0 -2)',
    right: '',
}
// Sitting lowers the shell by this much; the legs are squashed toward the
// ground by the same amount, so hips stay attached and feet stay planted.
const SIT = 7

// the sprite's ground line, in pixels below its top: where every foot rests
export const FEET = Math.round(GROUND * 0.5 - 2)

// Puts the figure into a pose (the numbers are explained at REST below).
// One figure, moved by its joints: nothing is redrawn and React never re-renders.
export function applyPose(svg, p) {
    const n = v => v.toFixed(2)
    const set = (name, value) => svg.querySelectorAll(`[data-j="${name}"]`).forEach(g => g.setAttribute('transform', value))
    const leg = (name, lift, swing) => {
        const squash = 1 - (p.sit * SIT + p.dy) / (GROUND - HIP.left[1])
        const [hx, hy] = HIP[name]
        set(`${name}Leg`, `translate(0 ${n(GROUND - lift)}) scale(1 ${n(squash)}) translate(0 ${-GROUND}) rotate(${n(swing)} ${hx} ${hy}) ${FIT[name]}`)
    }
    set('rig', `rotate(${n(p.spin)} 50 42) translate(50 ${GROUND}) rotate(${n(p.lean)}) scale(${n(2 - p.squash)} ${n(p.squash)}) translate(-50 ${-GROUND})`)
    leg('left', p.liftL, p.swingL)
    leg('middle', p.liftM, p.swingM)
    leg('right', p.liftR, p.swingR)
    set('shell', `translate(0 ${n(p.sit * SIT + p.dy)}) rotate(${n(p.tilt)} 50 47)`)
    set('leftUpper', `rotate(${n(p.upL)} 40 40)`)
    set('leftFore', `rotate(${n(p.armL)} 18 39)`)
    set('rightUpper', `rotate(${n(p.upR)} 66 34)`)
    set('rightFore', `rotate(${n(p.armR)} 88 38)`)
}

// How Rocky moves. Each move is a function of time (seconds) that returns the
// joints it cares about; everything else stays at REST. Pet.jsx eases from one
// pose to the next, so any move can follow any other.
//
// Angles are degrees about the joint, distances are units of the 100 x 100
// reference grid (two units are one pixel on the page).
//   dy, sit      shell down by dy; sit 0..1 folds the legs
//   lean, squash the whole figure, about the ground
//   tilt         the shell alone
//   spin         the whole figure, about its middle: dangling and tumbling
//   up*, arm*    upper arm and forearm; at 0 the hands are raised
//   lift*,swing* each leg: foot off the ground, rotation about the hip

export const REST = {
    dy: 0, sit: 0, lean: 0, squash: 1, tilt: 0, spin: 0,
    upL: 0, armL: -28, upR: 0, armR: 28,
    liftL: 0, swingL: 0, liftM: 0, swingM: 0, liftR: 0, swingR: 0,
}

const TAU = Math.PI * 2
const wave = (t, period, phase = 0) => Math.sin(TAU * (t / period + phase))
const up = v => Math.max(0, v)

export const MOVES = {
    // breathing, and a slow look around
    stand: t => ({ dy: 0.8 + wave(t, 2.6) * 0.8, tilt: wave(t, 5.2) * 2, armL: -28 + wave(t, 2.6) * 4, armR: 28 - wave(t, 2.6, 0.1) * 4 }),
    // three legs, one third of a step apart, so two always carry him
    walk: t => {
        const leg = i => [up(wave(t, 0.62, i / 3 + 0.25)) * 6, wave(t, 0.62, i / 3) * 11]
        const [[liftL, swingL], [liftM, swingM], [liftR, swingR]] = [leg(0), leg(1), leg(2)]
        return {
            liftL, swingL, liftM, swingM, liftR, swingR,
            dy: wave(t, 0.31) * 1.2, tilt: wave(t, 0.62) * 2, lean: 2,
            armL: -34 + wave(t, 0.62) * 12, armR: 30 + wave(t, 0.62) * 12,
        }
    },
    // in the air: legs tucked, arms flung
    fly: t => ({
        liftL: 5, swingL: 16, liftM: 8, liftR: 5, swingR: -16, dy: -2,
        armL: -8 + wave(t, 0.24) * 14, armR: 8 - wave(t, 0.24, 0.2) * 14, upL: 14, upR: -14,
    }),
    land: () => ({ squash: 0.76, sit: 0.8, armL: -62, armR: 62, upL: -8, upR: 8 }),
    // one arm up and swinging, the rest of him leaning into it
    wave: t => ({ armR: 4 + wave(t, 0.42) * 24, upR: -20, armL: -44, tilt: -4, lean: -2, dy: wave(t, 0.84) }),
    // jazz hands
    amaze: t => ({
        dy: -2 + wave(t, 0.26) * 2.2, armL: wave(t, 0.2) * 16, armR: -wave(t, 0.2, 0.1) * 16, upL: 12, upR: -12,
        liftL: up(wave(t, 0.26)) * 3, liftR: up(-wave(t, 0.26)) * 3,
    }),
    // a fist, held out
    bump: t => ({ upR: 6, armR: 78 + up(wave(t, 0.7)) * 6, armL: -44, lean: 5, tilt: 3 }),
    // picked up: everything hangs, and kicks
    held: t => ({
        liftL: 2, swingL: 14 + wave(t, 0.34) * 16, swingM: wave(t, 0.34, 0.3) * 18, liftR: 2, swingR: -14 + wave(t, 0.34, 0.6) * 16,
        armL: -6 + wave(t, 0.28) * 20, armR: 6 - wave(t, 0.28, 0.2) * 20, upL: 10, upR: -10, tilt: wave(t, 0.5) * 4,
    }),
    // thrown: a ball of rock; Pet.jsx turns it
    tossed: () => ({ sit: 0.6, liftL: 6, swingL: -14, liftM: 8, liftR: 6, swingR: 14, armL: 60, armR: -60 }),
    dizzy: t => ({ sit: 0.7, lean: wave(t, 1.1) * 8, tilt: wave(t, 1.1, 0.2) * 8, armL: -80 + wave(t, 1.1) * 8, armR: 84 + wave(t, 1.1) * 8, dy: 1 }),
    // both hands on the edge while the page rushes past
    brace: t => ({ sit: 1, armL: -70, armR: 70, upL: -10, upR: 10, dy: wave(t, 0.12) * 0.7 }),
    code: t => ({ sit: 1, armL: 72 + wave(t, 0.3) * 7, upR: 60, armR: 116 + wave(t, 0.23) * 6, tilt: 2 + wave(t, 3) * 1.5 }),
    game: t => ({ sit: 1, armL: 66 + wave(t, 0.36) * 3, upR: 30, armR: 57 + wave(t, 0.21) * 5, tilt: wave(t, 1.7) * 6, lean: wave(t, 1.7) * 2 }),
    read: t => ({ dy: 1 + wave(t, 3) * 0.6, armL: 74, upR: 24, armR: -52 + wave(t, 4) * 2, tilt: 3 + wave(t, 5) * 3 }),
    guitar: t => ({
        dy: up(wave(t, 0.5)) * 1.6, upL: -20, armL: 46 + wave(t, 2) * 7, upR: 30, armR: -118 + wave(t, 0.25) * 11,
        tilt: wave(t, 1) * 4, liftM: up(wave(t, 0.5)) * 4,
    }),
    sleep: t => ({ sit: 1, dy: 1.5 + wave(t, 3.4) * 1.2, armL: 105, armR: -105, tilt: 5, lean: 2 }),
}
export const pose = (move, t) => ({ ...REST, ...MOVES[move](t) })
