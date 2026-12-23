import React, { useId } from 'react'
// rocky.png is the reference (rocky.jpeg in the repo root) sampled down to its
// own 100 x 100 pixel grid: the same picture, about a hundredth of the bytes.
import rockyReference from '../assets/rocky.png'

// The rig that moves these parts is in rockyMoves.js.
// Masks follow the reference's pixel contours on its original 100 × 100 grid.
// Each limb keeps the original texture and proportions when it moves.
const CONTOURS = {
    body: 'M48 27H54V28H56V27H62V28H63V29H64V30H65V31H64V32H63V33H62V34H63V35H64V36H65V37H66V42H67V46H66V54H65V62H64V64H62V65H61V67H58V68H44V67H42V66H40V65H39V63H38V61H37V58H36V56H35V51H36V47H37V45H39V44H41V43H42V40H41V38H39V37H36V36H38V34H40V33H41V32H42V31H43V30H44V29H46V28H48Z',
    leftUpper: 'M18 39H21V37H24V35H35V36H39V37H42V38H43V43H42V45H39V46H28V45H24V44H18V43H16V41H18Z',
    leftFore: 'M16 7H19V8H20V10H21V11H22V13H23V16H24V15H26V16H27V19H26V20H24V22H23V34H22V39H21V41H20V42H16V40H15V37H14V37H14V27H13V23H14V20H15V18H16V17H15V16H14V15H13V13H14V12H15V13H16V14H17V13H16Z',
    rightUpper: 'M66 28H74V29H76V30H78V31H82V32H84V33H86V34H87V35H89V36H91V40H90V41H89V42H83V41H73V40H69V39H68V38H66V37H64V36H63V35H62V34H61V33H62V32H63V31H64V30H65V29H66Z',
    rightFore: 'M90 12H92V13H93V14H94V17H95V18H96V20H96V23H95V31H94V33H93V35H92V37H90V38H88V36H86V35H85V33H83V32H83V29H84V27H85V25H86V23H85V22H84V21H84V20H85V19H86V18H88V17H89V15H89V13H90Z',
    leftLeg: 'M27 45H35V46H36V48H35V51H33V54H31V57H28V59H25V62H22V65H20V66H21V68H22V70H23V73H24V76H25V79H26V81H27V82H28V83H29V89H28V90H20V91H18V89H18V86H16V85H14V83H13V81H12V79H11V76H10V73H9V70H8V69H6V68H6V62H7V61H8V60H12V61H13V60H15V57H17V55H20V53H23V50H25V47H27Z',
    middleLeg: 'M35 53H38V61H40V64H41V82H40V84H39V86H38V87H35V86H35V83H34V81H34V77H33V75H33V71H32V69H32V65H31V62H30V61H31V58H32V56H33V55H35Z',
    rightLeg: 'M66 42H75V43H77V44H78V45H79V46H81V47H83V48H84V49H85V50H86V51H87V52H88V53H89V55H90V57H91V59H90V77H89V79H88V82H87V84H86V85H84V84H83V81H82V77H81V72H80V65H79V62H77V61H74V59H72V57H70V56H69V54H67V53H66V51H65V48H65V44H66Z',
}

export default function RockySprite({ width, height, className }) {
    const id = useId().replace(/:/g, '')
    const part = name => (
        <g clipPath={`url(#${id}-${name})`}>
            <use href={`#${id}-texture`} />
        </g>
    )

    return (
        <svg className={className} viewBox="0 0 76 48" width={width} height={height} shapeRendering="crispEdges" focusable="false">
            <defs>
                <image id={`${id}-texture`} href={rockyReference} width="100" height="100" style={{ imageRendering: 'pixelated' }} />
                {Object.entries(CONTOURS).map(([name, d]) => (
                    <clipPath id={`${id}-${name}`} key={name}><path d={d} /></clipPath>
                ))}
            </defs>
            <g transform="translate(3 -2) scale(.5)">
                <g data-j="rig">
                    <g data-j="middleLeg">{part('middleLeg')}</g>
                    <g data-j="leftLeg">{part('leftLeg')}</g>
                    <g data-j="rightLeg">{part('rightLeg')}</g>
                    <g data-j="shell">
                        {part('body')}
                        <g data-j="rightUpper">{part('rightUpper')}</g>
                        <g data-j="leftUpper">{part('leftUpper')}</g>
                    </g>
                    {/* Props are drawn in sprite units, before the hands, so fingers stay
                        visible. CSS shows the ones his current act needs. */}
                    <g transform="translate(-6 4) scale(2)">
                        <g data-prop="code">
                            <path d="M36 39H53V41H36ZM50 24H53V39H50Z" className="px-k" />
                            <path d="M49 26V28M49 30V32M49 34V36" stroke="var(--yellow)" className="px-blink" />
                        </g>
                        <g data-prop="game">
                            <path d="M51 25H65V31H51Z" className="px-v" />
                            <path d="M54 26V30M52 28H56" stroke="var(--ink)" />
                            <path d="M62 27H64M60 29H62" stroke="var(--yellow)" className="px-blink" />
                        </g>
                        <g data-prop="read">
                            <path d="M46 14H62V33H46Z" className="px-k" />
                            <path d="M47 15H61V32H47Z" className="px-p" />
                            <path d="M49 18H57M49 21H55" stroke="#d8492b" />
                            <path d="M49 24H59M49 27H58M49 30H55" stroke="var(--violet)" />
                        </g>
                    </g>
                    <g data-j="shell">
                        <g data-prop="guitar" transform="translate(-6 4) scale(2)">
                            <g transform="rotate(38 34 24)">
                                <path d="M6 22H31V26H6ZM2 21H7V27H2Z" className="px-k" />
                                <path d="M7 23H31V25H7Z" fill="#c98f3c" />
                                <path d="M29 18H37V20H40V17H49V19H51V30H49V32H40V29H37V31H29V29H27V20H29Z" className="px-k" />
                                <path d="M30 19H36V21H41V18H48V20H50V29H48V31H41V28H36V30H30V28H28V21H30Z" fill="#d8492b" />
                                <path d="M36 22H40V27H36Z" className="px-k" />
                                <path d="M20 24H46" stroke="#fff" strokeWidth=".6" />
                            </g>
                        </g>
                    </g>
                    <g data-j="shell">
                        <g data-j="leftUpper"><g data-j="leftFore">{part('leftFore')}</g></g>
                        <g data-j="rightUpper"><g data-j="rightFore">{part('rightFore')}</g></g>
                    </g>
                </g>
            </g>
        </svg>
    )
}
