import React from 'react'

// A patch, set as a patch. `lines` are [kind, text] with kind '-', '+', ' '
// or '@'. Always the finished diff: something to read, not to wait for.
const KIND = { '-': ' is-del', '+': ' is-add', ' ': '', '@': ' is-hunk' }

export default function Diff({ name, stat, href, lines, label }) {
    return (
        <figure className="diff" aria-label={label}>
            <figcaption className="diff-bar">
                {href ? <a href={href} target="_blank" rel="noopener noreferrer">{name}</a> : <span>{name}</span>}
                <span>{stat}</span>
            </figcaption>
            <pre className="diff-body">
                {lines.map(([kind, text], i) => (
                    <span className={`diff-line${KIND[kind]}`} key={i}>
                        {kind !== '@' && <i>{kind}</i>}{text || ' '}
                    </span>
                ))}
            </pre>
        </figure>
    )
}
