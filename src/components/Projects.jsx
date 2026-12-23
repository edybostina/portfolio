import React from 'react'
import Region from './Region'
import { Speedup, Xor, Cpu6502 } from './Minis'

const RENDER = `${import.meta.env.BASE_URL}rasterizer.webp`

const rest = [
    {
        title: 'matrix-lib',
        Live: Speedup,
        desc: "Header-only linear algebra: 50+ operations, LU/QR, eigenvalues, optional BLAS. Loop order, blocking and threads took a big multiply from 1.2 s to 109 ms. I measured my hand-written SIMD against the compiler's too. It added nothing.",
        tags: ['C++17', 'multithreading', 'BLAS'],
        link: 'https://github.com/edybostina/matrix-lib-cpp',
    },
    {
        title: 'aegis',
        Live: Xor,
        desc: 'Cross-platform CLI for authenticated file encryption. Passphrase or keyfile, optional compression, whole directories, streamed in 64 KB chunks. Five tagged releases with CI.',
        tags: ['C++17', 'libsodium', 'XChaCha20-Poly1305'],
        link: 'https://github.com/edybostina/aegis',
    },
    {
        title: 'mos6502',
        note: 'wip',
        Live: Cpu6502,
        desc: 'Cycle-accurate 6502 emulator, built to run original NES software. The box below is a stand-in running five real opcodes.',
        tags: ['C', 'emulation'],
        link: 'https://github.com/edybostina/mos6502',
    },
]

function Src({ href, name }) {
    return (
        <a className="src-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} source on GitHub`}>
            [src]
        </a>
    )
}

function Tags({ tags }) {
    return (
        <ul className="tags" aria-label="Stack">
            {tags.map(t => <li key={t}>{t}</li>)}
        </ul>
    )
}

export default function Projects() {
    return (
        <Region id="projects" perm="r-x" tone="orange">
            <h2 className="sr-only">projects</h2>

            <article className="featured">
                <figure className="render">
                    <img
                        src={RENDER} width="1800" height="880" loading="lazy"
                        alt="A yellow biplane and a gold monkey head over low-poly pine trees on a chequered floor, with shadows, drawn by the rasterizer"
                    />
                    <figcaption>scenes/flyover.json, drawn by the rasterizer. no gpu involved.</figcaption>
                </figure>
                <div>
                    <header className="project-head">
                        <h3 className="giant giant--2">rasterizer</h3>
                        <Src href="https://github.com/edybostina/rasterizer" name="rasterizer" />
                    </header>
                    <p className="lead">
                        A software 3D renderer: clipping, edge functions, perspective-correct textures and
                        shadow maps, all on the CPU.
                    </p>
                    <p className="project-desc">
                        5.9k triangles at 1920x1080 in real time. The screen is split into 64x64 tiles that
                        threads claim from an atomic counter, no locks, which makes it 2.6x faster on four cores.
                    </p>
                    <Tags tags={['C++', 'SDL2', 'multithreading']} />
                </div>
            </article>

            <div className="project-grid">
                {rest.map(p => (
                    <article className="project" key={p.title}>
                        <header className="project-head">
                            <h3 className="sub-head">
                                {p.title}
                                {p.note && <span className="project-flag">{p.note}</span>}
                            </h3>
                            <Src href={p.link} name={p.title} />
                        </header>
                        <p className="project-desc">{p.desc}</p>
                        <Tags tags={p.tags} />
                        {React.createElement(p.Live)}
                    </article>
                ))}
            </div>
        </Region>
    )
}
