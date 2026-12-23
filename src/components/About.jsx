import React from 'react'
import { BEFORE, NOW } from '../data/site'
import Region from './Region'
import Sched from './Sched'

const ATTRS = [
    { k: 'languages', v: ['C', 'C++', 'Assembly', 'Python', 'Shell'] },
    { k: 'tools', v: ['QEMU', 'GDB', 'CMake', 'Buildroot', 'U-Boot', 'git'] },
]

export default function About() {
    return (
        <Region id="about" perm="rw-" tone="paper">
            <h2 className="giant">about</h2>

            <div className="about">
                <div>
                    <div className="prose about-prose">
                        <p>
                            I mostly write C: embedded firmware, OS kernels and low-level systems tooling. I
                            like the math underneath too, and a bit of AI/ML. I'm in my third year of CS at
                            Politehnica Bucharest.
                        </p>
                        <p>
                            When I'm not doing that, I like watching and playing football, strumming the
                            guitar, and drinking beer with my closest friends.
                        </p>
                    </div>

                    <ul className="before">
                        {BEFORE.map(b => (
                            <li key={b.t}>
                                <span className="before-y">{b.y}</span>
                                <div>
                                    <h3>{b.t}</h3>
                                    <p>{b.d}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="about-side">
                    <div className="now">
                        <h3 className="sub-head">currently</h3>
                        <ul>
                            {NOW.map(n => <li key={n}>{n}</li>)}
                        </ul>
                    </div>

                    <table className="t kv">
                        <tbody>
                            {ATTRS.map(a => (
                                <tr key={a.k}>
                                    <th scope="row">{a.k}</th>
                                    <td>
                                        <ul className="inline">{a.v.map(v => <li key={v}>{v}</li>)}</ul>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Sched />
        </Region>
    )
}
