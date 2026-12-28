import { PALETTE } from '../domain/constants.js'
import { fmt } from '../utils/format.js'

export default function DonutChart({ data, total }) {
  const R = 70, C = 2 * Math.PI * R
  let acc = 0
  const segs = data.map(([cat, v], i) => {
    const frac = total ? v / total : 0
    const seg = { cat, v, color: PALETTE[i % PALETTE.length], dash: frac * C, offset: -acc * C, pct: frac * 100 }
    acc += frac
    return seg
  })
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 180 180" className="donut">
        <circle cx="90" cy="90" r={R} className="donut-bg" />
        {segs.map(s => (
          <circle key={s.cat} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
            strokeDasharray={`${Math.max(s.dash - 2, 0)} ${C - s.dash + 2}`}
            strokeDashoffset={s.offset} transform="rotate(-90 90 90)" className="donut-seg">
            <title>{s.cat}: {fmt(s.v)} ({s.pct.toFixed(1)}%)</title>
          </circle>
        ))}
        <text x="90" y="86" textAnchor="middle" className="donut-total">{fmt(total)}</text>
        <text x="90" y="106" textAnchor="middle" className="donut-sub">סך הוצאות</text>
      </svg>
      <ul className="legend">
        {segs.map(s => (
          <li key={s.cat}><i style={{ background: s.color }} /><span>{s.cat}</span>
            <b>{fmt(s.v)}</b><em>{s.pct.toFixed(1)}%</em></li>
        ))}
        {!segs.length && <li className="muted">אין הוצאות החודש עדיין</li>}
      </ul>
    </div>
  )
}
