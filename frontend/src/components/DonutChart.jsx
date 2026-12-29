import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import { fmt } from '../utils/format.js'
import {
  BgCircle, Legend, LegendEmpty, LegendItem, LegendName, LegendPct,
  LegendTotal, Seg, SubText, Svg, Swatch, TotalText, Wrap,
} from './DonutChart.styles.js'

export default function DonutChart({ data, total }) {
  const theme = useTheme()
  const R = 70, C = 2 * Math.PI * R
  let acc = 0
  const segs = data.map(([cat, v]) => {
    const frac = total ? v / total : 0
    const seg = { cat, v, color: getCategoryColor(theme, cat), dash: frac * C, offset: -acc * C, pct: frac * 100 }
    acc += frac
    return seg
  })
  return (
    <Wrap>
      <Svg viewBox="0 0 180 180" role="img" aria-label={'התפלגות הוצאות, סך הכול ' + fmt(total) +
          (segs.length ? ': ' + segs.map(s => s.cat + ' ' + s.pct.toFixed(0) + '%').join(', ') : '')}>
        <BgCircle cx="90" cy="90" r={R} />
        {segs.map(s => (
          <Seg key={s.cat} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
            strokeDasharray={`${Math.max(s.dash - 2, 0)} ${C - s.dash + 2}`}
            strokeDashoffset={s.offset} transform="rotate(-90 90 90)">
            <title>{s.cat + ': ' + fmt(s.v) + ' (' + s.pct.toFixed(1) + '%)'}</title>
          </Seg>
        ))}
        <TotalText x="90" y="86" textAnchor="middle">{fmt(total)}</TotalText>
        <SubText x="90" y="106" textAnchor="middle">סך הוצאות</SubText>
      </Svg>
      <Legend>
        {segs.map(s => (
          <LegendItem key={s.cat}><Swatch $color={s.color} /><LegendName>{s.cat}</LegendName>
            <b>{fmt(s.v)}</b><LegendPct>{s.pct.toFixed(1)}%</LegendPct></LegendItem>
        ))}
        {segs.length > 0 && (
          <LegendTotal>
            <LegendName>סך הכול</LegendName>
            <b>{fmt(total)}</b><LegendPct>100%</LegendPct>
          </LegendTotal>
        )}
        {!segs.length && <LegendEmpty>אין הוצאות החודש עדיין</LegendEmpty>}
      </Legend>
    </Wrap>
  )
}
