import { useTheme } from 'styled-components'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import {
  ChartLegend, LegendDot, NetWorth, NetWorthLabel, NetWorthSub,
  NetWorthValue, RatioBar, RatioEmpty, RatioFill,
} from '../BalanceView.styles.js'

/**
 * Net-worth hero. The assets/liabilities ratio bar is honest at
 * zero (empty track + words, never a fake 50/50) and always has a
 * text label with amounts and percents, not color alone.
 */
export default function NetWorthHero({ balance }) {
  const theme = useTheme()
  const total = balance.total_assets + balance.total_liabilities
  const assetPct = total ? balance.total_assets / total * 100 : 0
  const liabilityPct = total ? balance.total_liabilities / total * 100 : 0
  return (
    <NetWorth>
      <NetWorthLabel><Icon name="scale" size={16} /> שווי נקי</NetWorthLabel>
      <NetWorthValue $neg={balance.net_worth < 0}>{fmt(balance.net_worth)}</NetWorthValue>
      <NetWorthSub>
        נכסים {fmt(balance.total_assets)} − התחייבויות {fmt(balance.total_liabilities)}
      </NetWorthSub>
      {total > 0 ? (
        <>
          <RatioBar
            role="img"
            aria-label={`יחס נכסים להתחייבויות: נכסים ${fmt(balance.total_assets)}, ${Math.round(assetPct)} אחוז; התחייבויות ${fmt(balance.total_liabilities)}, ${Math.round(liabilityPct)} אחוז`}
          >
            <RatioFill $tone="assets" $width={assetPct} />
            <RatioFill $tone="liabilities" $width={liabilityPct} />
          </RatioBar>
          <ChartLegend aria-hidden="true">
            <span><LegendDot $color={theme.income} /> נכסים {fmt(balance.total_assets)} ({Math.round(assetPct)}%)</span>
            <span><LegendDot $color={theme.expense} /> התחייבויות {fmt(balance.total_liabilities)} ({Math.round(liabilityPct)}%)</span>
          </ChartLegend>
        </>
      ) : (
        <>
          <RatioBar role="img" aria-label="עדיין אין נכסים או התחייבויות במאזן" />
          <RatioEmpty>עדיין אין נכסים או התחייבויות — הוסף את הראשון למטה</RatioEmpty>
        </>
      )}
    </NetWorth>
  )
}
