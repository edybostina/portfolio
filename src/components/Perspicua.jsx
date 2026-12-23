import React, { useRef } from 'react'
import { LINKS } from '../data/site'
import Region from './Region'
import Diff from './Diff'
import { SyscallBus } from './Minis'

const BOOT_IMG = `${import.meta.env.BASE_URL}perspicua-boot.jpg`
const BOOT_ALT = "perspicua's console after boot: the kernel log from driver probe to userspace, then kfetch reporting Perspicua 0.1.2 on a Raspberry Pi 4 Model B, aarch64, four Cortex-A72 cores"
const BUG = '5d452ed'

// Line for line from the capture. null marks a stretch that was left out.
const LOG = [
    ['0.010000', 'driver: pl011-uart probed successfully'],
    null,
    ['0.024000', 'perspicua kernel v0.1.2-43-g26ce987-dirty (built 2026-10-13)'],
    ['0.031000', 'lockdep: initialized kernel lock dependency validator'],
    null,
    ['0.072000', 'pmm: 3939 MB free - buddy system ready'],
    null,
    ['0.113000', 'sched: Initialized with 4 cores'],
    ['0.117000', 'smp: Bringing up secondary cores...'],
    ['0.122000', 'smp: CPU3 online'],
    ['0.124000', 'smp: CPU2 online'],
    ['0.127000', 'smp: CPU1 online'],
    ['0.130000', 'vfs: Virtual File System initialized'],
    null,
    ['0.485000', 'fat32: partition at LBA 16384, 261118 clusters of 4 sectors'],
    ['0.491000', 'procfs: mounted at /proc'],
    ['0.500000', "proc: loaded '/bin/init.elf' (PID 1)"],
]
const FETCH = [
    ['OS', 'Perspicua 0.1.2 aarch64'],
    ['Host', 'Raspberry Pi 4 Model B Rev 1.4'],
    ['CPU', 'Cortex-A72 (4) @ 1.50 GHz'],
    ['Memory', '6 MiB / 3939 MiB (0%)'],
]

// The block diagram restates the description beside it and nothing else.
const KERNEL = [
    ['SMP', 'four cores'],
    ['virtual memory', 'copy-on-write'],
    ['VFS', 'FAT32 root'],
    ['page cache'],
]
const CHECKS = ['40+ test suites', 'UBSAN', 'lockdep', 'in-kernel debugger']

// From sched_sleep_ms() and sched_task_set_blocked() in the commit, excerpted
// and rewrapped.
const FIX = [
    ['@', '@@ sched_sleep_ms @@'],
    ['-', 'curr->state = SCHED_TASK_BLOCKED;'],
    ['+', 'while (!sched_task_set_blocked(curr)) {'],
    ['+', '    sched_schedule();'],
    ['+', '}'],
    ['@', '@@ sched_task_set_blocked @@'],
    ['+', 'enum sched_task_state expected = SCHED_TASK_RUNNING;'],
    ['+', 'return __atomic_compare_exchange_n('],
    ['+', '    &t->state, &expected,'],
    ['+', '    SCHED_TASK_BLOCKED, 0,'],
    ['+', '    __ATOMIC_SEQ_CST, __ATOMIC_SEQ_CST);'],
]

function BlockDiagram() {
    return (
        <figure className="bd" aria-label="perspicua, block diagram">
            <div className="bd-layer">
                <span className="bd-lab">userspace</span>
                <ul className="bd-cells">
                    <li className="bd-cell">shell</li>
                    <li className="bd-cell">libc</li>
                    <li className="bd-cell">tetris</li>
                </ul>
            </div>
            <SyscallBus />
            <div className="bd-layer">
                <span className="bd-lab">kernel</span>
                <div>
                    <ul className="bd-cells">
                        {KERNEL.map(([name, sub]) => (
                            <li className="bd-cell" key={name}>{name}{sub && <small>{sub}</small>}</li>
                        ))}
                    </ul>
                    <ul className="bd-cells bd-checks">
                        {CHECKS.map(c => <li className="bd-cell" key={c}>{c}</li>)}
                    </ul>
                </div>
            </div>
            <p className="bd-hw">Raspberry Pi 4</p>
        </figure>
    )
}

export default function Perspicua() {
    const dialog = useRef(null)

    return (
        <Region id="perspicua" perm="r-x" tone="ink">
            <header className="project-head">
                <h2 className="giant">perspicua</h2>
                <a className="src-link" href={LINKS.perspicua} target="_blank" rel="noopener noreferrer" aria-label="perspicua source on GitHub">[src]</a>
            </header>

            <div className="psp-top">
                <div>
                    <p className="lead">
                        A 64-bit UNIX-like kernel for the Raspberry Pi 4, written from scratch with three
                        friends. It boots on the real board to a userspace shell, runs on all four cores,
                        and has its own libc, a text editor and tetris.
                    </p>
                    <p className="psp-note">
                        I maintain it: about 600 of the 700 commits are mine. CI boots it in QEMU and runs the
                        in-kernel test suites on every pull request.
                    </p>
                    <ul className="tags" aria-label="Stack">
                        {['C', 'AArch64 asm', 'bare metal'].map(t => <li key={t}>{t}</li>)}
                    </ul>
                    <BlockDiagram />
                </div>

                <figure className="rx">
                    <figcaption>
                        <span>uart0 rx, from a Raspberry Pi 4</span>
                        <button type="button" className="text-btn" onClick={() => dialog.current?.showModal()}>full capture -&gt;</button>
                    </figcaption>
                    <div className="rx-log">
                        {LOG.map((l, i) => l
                            ? <span className="rx-line" key={i}><i>[ {l[0]}]</i> {l[1]}</span>
                            : <span className="rx-line" key={i}><i>[...]</i></span>)}
                        <span className="rx-line">[ INIT ] Userspace started</span>
                        <span className="rx-line">[ INIT ] Forking shell...</span>
                        <span className="rx-line"><i>[...]</i></span>
                        <span className="rx-line"><b>perspicua:/$</b> kfetch</span>
                        {FETCH.map(([k, v]) => <span className="rx-line rx-kv" key={k}><b>{k}</b>{v}</span>)}
                        <span className="rx-line"><b>perspicua:/$</b> <span className="rx-cursor" /></span>
                    </div>
                </figure>
            </div>

            <div className="bug">
                <div>
                    <h3 className="sub-head">one bug: the task that forgot it was awake</h3>
                    <div className="prose">
                        <p>
                            Going to sleep starts with a task marking itself blocked. If another core had
                            woken it a moment earlier, it was already back on a run queue, and that write
                            erased the wakeup. The next wakeup could then queue it a second time, which
                            corrupts the run queue.
                        </p>
                        <p>
                            Now a task can only go from running to blocked, with a compare-and-swap. If it
                            loses the race, it stays awake.
                        </p>
                    </div>
                </div>
                <Diff
                    name={`fix(sched) ${BUG}`}
                    stat="+235 -94"
                    href={`${LINKS.perspicua}/commit/${BUG}`}
                    label="The fix, excerpted from the commit"
                    lines={FIX}
                />
            </div>

            <dialog
                ref={dialog}
                className="capture"
                aria-label="perspicua boot capture"
                onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}
            >
                <div className="capture-bar">
                    <span>perspicua, booted on a Raspberry Pi 4</span>
                    <button type="button" className="text-btn" onClick={() => dialog.current?.close()}>close</button>
                </div>
                <img src={BOOT_IMG} width="1368" height="2082" loading="lazy" alt={BOOT_ALT} />
            </dialog>
        </Region>
    )
}
