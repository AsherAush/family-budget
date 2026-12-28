import Icon from '../../components/icons/Icon.jsx'
import AnimatedNumber from './AnimatedNumber.jsx'
import { Hero, HeroLabel, HeroAmount, HeroSub } from './BalanceHero.styles.js'

export default function BalanceHero({ summary, onNavigate }) {
  return (
    <Hero onClick={() => onNavigate('monthly')}>
      <HeroLabel><Icon name="scale" size={18} /> מאזן החודש</HeroLabel>
      <HeroAmount $neg={summary?.balance < 0}><AnimatedNumber value={summary?.balance} /></HeroAmount>
      <HeroSub>
        {summary?.balance >= 0 ? 'אתם בפלוס, כל הכבוד' : 'החודש במינוס, שווה להציץ בתובנות'}
      </HeroSub>
    </Hero>
  )
}
