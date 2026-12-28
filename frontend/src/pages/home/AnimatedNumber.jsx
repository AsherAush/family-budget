import { useCountUp } from '../../hooks/useCountUp.js'
import { fmt } from '../../utils/format.js'

/** Shared count-up number for the home dashboard. */
export default function AnimatedNumber({ value }) {
  return <>{fmt(useCountUp(value || 0))}</>
}
