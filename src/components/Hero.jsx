import React from 'react'
import { LINKS, PATCHES_UPSTREAM, STATS } from '../data/site'
import Region from './Region'
import BootScene from './BootScene'

export default function Hero() {
    return (
        <Region id="home" perm="rw-" tone="violet">
            <BootScene />

            <div className="hero-body">
                <h1 className="hero-name">Eduard<br />Bostina</h1>
                <p className="hero-sub">
                    I write C and C++ close to the hardware: <a href="#perspicua">a kernel</a> that boots
                    on a real Raspberry Pi, and <a href="#gsoc">{PATCHES_UPSTREAM} patches</a> merged
                    into Linux.
                </p>
                <p className="hero-status">
                    CS student at Politehnica Bucharest, looking for a summer 2027 internship in the EU or UK.
                </p>
                <div className="hero-actions">
                    <a className="btn btn-primary" href={LINKS.cv} target="_blank" rel="noopener noreferrer">cv.pdf</a>
                    <a className="btn" href={LINKS.email}>email</a>
                    <a className="text-btn" href="#perspicua">see it boot -&gt;</a>
                </div>
            </div>

            <dl className="readout" aria-label="In numbers">
                {STATS.map(g => (
                    <div className="readout-group" key={g.label}>
                        <dt>
                            {g.href ? (
                                <a href={g.href} {...(g.href[0] === '#' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{g.label}</a>
                            ) : g.label}
                        </dt>
                        {g.items.map(s => (
                            <dd key={s.k}><span className="readout-n">{s.n}</span> {s.k}</dd>
                        ))}
                    </div>
                ))}
            </dl>
        </Region>
    )
}
