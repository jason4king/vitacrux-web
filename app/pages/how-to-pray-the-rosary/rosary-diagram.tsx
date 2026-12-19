// Original rosary diagram (not traced from any published image). The loop has 55 evenly
// spaced positions: the centerpiece at the bottom, then five decades of ten small beads
// separated by four large beads, going up the right side. The pendant hangs below the
// centerpiece: a large bead, three small beads, a large bead and the crucifix.
// Numbered markers match the steps on the page.

const CX = 200, CY = 205, R = 150, SLOTS = 55
const point = (slot: number) => {
  const angle = (90 - slot * 360 / SLOTS) * Math.PI / 180
  return { x: CX + R * Math.cos(angle), y: CY + R * Math.sin(angle) }
}
const isLarge = (slot: number) => slot === 11 || slot === 22 || slot === 33 || slot === 44

function Marker({ n, x, y, tx, ty }: { n: number; x: number; y: number; tx: number; ty: number }) {
  return <g>
    <line x1={x} y1={y} x2={tx} y2={ty} stroke="#a79f92" strokeWidth="1"/>
    <circle cx={tx} cy={ty} r="11" fill="#252924"/>
    <text x={tx} y={ty + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff" fontFamily="var(--font-body),Arial,sans-serif">{n}</text>
  </g>
}

export default function RosaryDiagram() {
  const loop = Array.from({ length: SLOTS - 1 }, (_, index) => index + 1)
  const medal = point(0)
  const pendant = [
    { y: medal.y + 34, large: true },
    { y: medal.y + 58, large: false },
    { y: medal.y + 76, large: false },
    { y: medal.y + 94, large: false },
    { y: medal.y + 120, large: true },
  ].reverse()
  const firstDecade = point(5)
  const firstLarge = point(11)
  return <svg viewBox="0 0 400 560" role="img" aria-labelledby="rosary-diagram-title rosary-diagram-desc">
    <title id="rosary-diagram-title">Parts of a rosary</title>
    <desc id="rosary-diagram-desc">A loop of five decades of ten small beads separated by large beads, joined at a centerpiece. Below it hang a large bead, three small beads, another large bead and a crucifix. Numbers 1 to 8 match the steps on this page.</desc>
    <circle cx={CX} cy={CY} r={R} fill="none" stroke="#c9c1b4" strokeWidth="1.5"/>
    <line x1={medal.x} y1={medal.y} x2={medal.x} y2={medal.y + 150} stroke="#c9c1b4" strokeWidth="1.5"/>
    {loop.map(slot => { const p = point(slot); return <circle key={slot} cx={p.x} cy={p.y} r={isLarge(slot) ? 8.5 : 5.5} fill={isLarge(slot) ? "#9d583b" : "#2f302b"}/> })}
    <path d={`M ${medal.x - 13} ${medal.y - 10} h 26 l -4 20 q -9 7 -18 0 z`} fill="#c08a64" stroke="#7d4529" strokeWidth="1.5"/>
    {pendant.map((bead, index) => <circle key={index} cx={medal.x} cy={bead.y} r={bead.large ? 8.5 : 5.5} fill={bead.large ? "#9d583b" : "#2f302b"}/>)}
    <g transform={`translate(${medal.x} ${medal.y + 136})`}><rect x="-4.5" y="0" width="9" height="62" rx="1.5" fill="#2f302b"/><rect x="-19" y="15" width="38" height="9" rx="1.5" fill="#2f302b"/></g>
    <Marker n={1} x={medal.x + 20} y={medal.y + 160} tx={medal.x + 70} ty={medal.y + 168}/>
    <Marker n={2} x={medal.x + 10} y={pendant[0].y} tx={medal.x + 70} ty={pendant[0].y}/>
    <Marker n={3} x={medal.x + 8} y={pendant[2].y} tx={medal.x + 70} ty={pendant[2].y + 2}/>
    <Marker n={4} x={medal.x - 3} y={pendant[3].y - 12} tx={medal.x - 64} ty={medal.y + 66}/>
    <Marker n={5} x={medal.x - 10} y={pendant[4].y} tx={medal.x - 64} ty={medal.y + 32}/>
    <Marker n={6} x={firstDecade.x + 7} y={firstDecade.y} tx={firstDecade.x + 46} ty={firstDecade.y + 10}/>
    <Marker n={7} x={firstLarge.x + 10} y={firstLarge.y} tx={firstLarge.x + 42} ty={firstLarge.y - 6}/>
    <Marker n={8} x={medal.x + 13} y={medal.y + 2} tx={medal.x + 64} ty={medal.y + 22}/>
  </svg>
}
