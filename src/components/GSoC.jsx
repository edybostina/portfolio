import React, { useEffect, useRef, useState } from 'react'
import { LINKS, PATCHES, PATCHES_UPSTREAM, commitUrl } from '../data/site'
import { findPost, postsByDate } from '../data/gsocPosts'
import Region from './Region'
import Diff from './Diff'

// Excerpted from faa63a51bea1, "dt-bindings: w1: Convert HDQ One Wire to DT
// schema"; the diffstat is the whole commit's.
const HDQ = PATCHES.find(p => p.h === 'faa63a51bea1')
const BINDING = [
    ['@', '@@ omap-hdq.txt @@'],
    ['-', '- compatible : should be "ti,omap3-1w" or "ti,am4372-hdq"'],
    ['-', '- interrupts : interrupt line.'],
    ['-', '- ti,mode: should be "hdq": HDQ mode  "1w": one-wire mode.'],
    ['-', '           If not specified HDQ mode is implied.'],
    ['@', '@@ ti,hdq.yaml @@'],
    ['+', 'compatible:'],
    ['+', '  enum:'],
    ['+', '    - ti,omap3-1w'],
    ['+', '    - ti,am4372-hdq'],
    ['+', ''],
    ['+', 'interrupts:'],
    ['+', '  maxItems: 1'],
    ['+', ''],
    ['+', 'ti,mode:'],
    ['+', '  $ref: /schemas/types.yaml#/definitions/string'],
    ['+', '  enum:'],
    ['+', '    - hdq'],
    ['+', '    - 1w'],
    ['+', '  default: hdq'],
]

const PICKS = ['tests-were-lying', 'what-upstream-taught-me', 'bottleneck-moved-upstream'].map(findPost)
const SHOWN = 6 // rows on a phone before the rest are asked for; .ledger in index.css hides from the 7th

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const day = d => `${d.slice(8)} ${MONTHS[Number(d.slice(5, 7)) - 1]}`

export default function GSoC() {
    const [all, setAll] = useState(false)
    const ledger = useRef(null)

    // the button goes away once pressed, so hand focus to the first new row
    useEffect(() => {
        if (all) ledger.current?.children[SHOWN]?.querySelector('a')?.focus({ preventScroll: true })
    }, [all])

    return (
        <Region id="gsoc" name="linux" perm="r--" tone="yellow">
            <h2 className="giant">{PATCHES_UPSTREAM} patches in linux</h2>

            <div className="gsoc-intro">
                <div>
                    <div className="prose">
                        <p>
                            I spent the summer of 2026 on Google Summer of Code with The Linux Foundation,
                            converting the kernel's devicetree bindings from free-form <code>.txt</code> into
                            validated YAML schemas: the machine-checkable contracts that describe how
                            hardware is wired up on a board.
                        </p>
                        <p>
                            For each one that meant writing the schema, fixing the <code>.dts</code> sources
                            that disagreed with it, and reading the driver to make sure the schema matched
                            what it expects. Real maintainers, real review, merged into the tree everyone runs.
                        </p>
                    </div>

                    <h3 className="sub-head log-head">I kept a log, mistakes included</h3>
                    <ul className="picks">
                        {PICKS.map(p => (
                            <li key={p.slug}>
                                <a href={`#/gsoc/${p.slug}`}>
                                    <span className="pick-title">{p.title}</span>
                                    <span className="pick-sum">{p.summary}</span>
                                </a>
                            </li>
                        ))}
                        <li><a className="pick-all" href="#/blog">all {postsByDate.length} entries -&gt;</a></li>
                    </ul>
                </div>
                <Diff
                    name={`w1: Convert HDQ One Wire ${HDQ.h.slice(0, 7)}`}
                    stat="+71 -23"
                    href={commitUrl(HDQ.h)}
                    lines={BINDING}
                    label="One binding, before and after, excerpted from the commit"
                />
            </div>

            <div className="block-head ledger-head">
                <h3 className="sub-head">every commit, in Linus's tree</h3>
                <a className="text-btn" href={LINKS.lore} target="_blank" rel="noopener noreferrer">the reviews, on lore -&gt;</a>
            </div>
            <ol ref={ledger} className={`ledger${all ? ' is-open' : ''}`}>
                {PATCHES.map(p => (
                    <li key={p.h}>
                        <a href={commitUrl(p.h)} target="_blank" rel="noopener noreferrer">
                            <time dateTime={p.d}>{day(p.d)}</time>
                            <span className="ledger-t"><b>{p.s}</b> {p.t}</span>
                            <code>{p.h.slice(0, 7)}</code>
                        </a>
                    </li>
                ))}
            </ol>
            {!all && (
                <button type="button" className="btn ledger-more" onClick={() => setAll(true)}>
                    show the other {PATCHES.length - SHOWN}
                </button>
            )}
        </Region>
    )
}
