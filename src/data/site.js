// Single source for links, numbers and proof. Anything that appears in more
// than one place on the page lives here so it can't drift.

export const EMAIL = 'egbostina@gmail.com'

export const LINKS = {
    cv: `${import.meta.env.BASE_URL}Eduard_Bostina_CV.pdf`,
    email: `mailto:${EMAIL}`,
    github: 'https://github.com/edybostina',
    linkedin: 'https://linkedin.com/in/edybostina',
    instagram: 'https://instagram.com/edybostina',
    lore: 'https://lore.kernel.org/all/?q=egbostina@gmail.com',
    perspicua: 'https://github.com/perspicua/perspicua',
}

export const commitUrl = hash => `https://git.kernel.org/torvalds/c/${hash}`

// Every commit in Linus's tree, newest first, by the date it was committed.
// h: hash, s: subsystem (the directory under devicetree/bindings; 'dts' for
// changes to the device tree sources), t: subject without its prefix.
// Read from torvalds/linux on 23 Dec 2026. Add a row and every count follows.
export const PATCHES = [
    { h: 'e44caef88487', d: '2026-09-29', s: 'clock', t: 'Convert TI Palmas Clock to DT schema' },
    { h: '9b344554351f', d: '2026-09-24', s: 'mfd', t: 'Convert TI TWL6040 to DT schema' },
    { h: '2758c011b541', d: '2026-09-24', s: 'mfd', t: 'Convert TPS61050 to DT schema' },
    { h: '6c0b7357e3c7', d: '2026-09-21', s: 'net', t: 'Convert WL1251 to DT schema' },
    { h: 'abc07c4a34ae', d: '2026-09-06', s: 'pwm', t: 'Convert TI PWM Subsystem to DT schema' },
    { h: '8d36324171f9', d: '2026-08-31', s: 'dts', t: 'Disable keypad and enable it on the boards that use it' },
    { h: 'eaeb86b1194e', d: '2026-08-31', s: 'dts', t: 'Fix Palmas RTC node names' },
    { h: '6980da9a69f5', d: '2026-08-31', s: 'input', t: 'Convert TI Keypad Controller to DT schema' },
    { h: 'b0ac345bad82', d: '2026-08-30', s: 'sound', t: 'Convert TI DA830 EVM audio to DT schema' },
    { h: '7a89ec1b4fcc', d: '2026-08-30', s: 'regulator', t: 'Convert TPS65023 to DT schema' },
    { h: '4d31434fea51', d: '2026-08-19', s: 'rtc', t: 'Convert TI Palmas RTC to DT schema' },
    { h: '16f212563f86', d: '2026-08-17', s: 'clock', t: 'Convert APLL clock to DT schema' },
    { h: 'ff0fec263c0e', d: '2026-08-17', s: 'net', t: 'Convert TI HECC to DT schema' },
    { h: 'b568b68320cb', d: '2026-08-15', s: 'mailbox', t: 'Convert TI Message Manager to DT schema' },
    { h: 'fc301955cf09', d: '2026-08-14', s: 'pinctrl', t: 'Convert TI DA850 pupd to DT schema' },
    { h: 'f963a45a1152', d: '2026-08-11', s: 'arm', t: 'Convert L4 interconnect to DT schema' },
    { h: '9d5690497509', d: '2026-08-11', s: 'power', t: 'Convert TI SmartReflex to DT schema' },
    { h: '95231a92250e', d: '2026-08-06', s: 'leds', t: 'Convert TPS65217 to DT schema' },
    { h: 'a764e2a61759', d: '2026-07-30', s: 'mfd', t: 'Convert OMAP USB TLL to DT schema' },
    { h: '691f40e482dc', d: '2026-07-25', s: 'input', t: 'Convert TI TPS65217 power button to DT schema' },
    { h: '4ec74681d93e', d: '2026-07-07', s: 'bus', t: 'Convert DA8XX MSTPRI to DT schema' },
    { h: 'f13ca4f2b01e', d: '2026-07-06', s: 'mmc', t: 'Convert TI OMAP2420 MMC to DT schema' },
    { h: 'faa63a51bea1', d: '2026-07-04', s: 'w1', t: 'Convert HDQ One Wire to DT schema' },
    { h: 'dcf7bac8c247', d: '2026-06-01', s: 'dts', t: 'Rename wdt node to watchdog' },
    { h: 'd651a264536b', d: '2026-05-03', s: 'watchdog', t: 'Convert TS-4800 to DT schema' },
    { h: 'ca2932ae84f4', d: '2026-03-27', s: 'dts', t: 'Use symbolic macro for IOMUXC_SAI2_TXC__GPIO4_IO25' },
    { h: '35e688ec5010', d: '2026-03-19', s: 'input', t: 'Convert TS-4800 to DT schema' },
]

export const PATCHES_UPSTREAM = PATCHES.length
export const SUBSYSTEMS = new Set(PATCHES.map(p => p.s).filter(s => s !== 'dts')).size

// Grouped by what they count, so no number borrows another's subject.
// perspicua: C, headers and assembly on dev, 23 Dec 2026.
export const STATS = [
    { label: 'perspicua', href: LINKS.perspicua, items: [
        { n: '62k', k: 'lines of code' },
        { n: '47', k: 'syscalls' },
    ] },
    { label: 'linux', href: '#gsoc', items: [
        { n: String(PATCHES_UPSTREAM), k: 'patches merged' },
        { n: String(SUBSYSTEMS), k: 'subsystems' },
    ] },
    { label: 'upb', items: [
        { n: '9.4/10', k: 'gpa' },
    ] },
]

export const NOW = [
    'scheduler work in perspicua',
    'reading about lock-free queues',
]

// Straight from the CV.
export const BEFORE = [
    { y: '2025', t: 'Google Arm summer school, embedded Linux', d: 'Brought up an NXP i.MX93 from scratch: TF-A, U-Boot, kernel, Buildroot and a TrustZone secure world.' },
    { y: '2025', t: 'JetBrains Student Quiz, global final', d: '6th worldwide, 2nd in Romania.' },
    { y: '2024', t: 'AcadNet, national olympiad in applied informatics', d: 'Gold medal, top 1%. Self-taught, from an economics high school.' },
]
