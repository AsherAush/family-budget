import Icon from '../../components/icons/Icon.jsx'
import AnimatedNumber from './AnimatedNumber.jsx'

export default function BalanceHero({ summary, onNavigate }) {
  return (
    <button className="home-hero reveal" onClick={() => onNavigate('monthly')}>
      <span className="home-hero-label"><Icon name="scale" size={18} /> מאזן החודש</span>
      <strong className={summary?.balance < 0 ? 'neg' : ''}><AnimatedNumber value={summary?.balance} /></strong>
      <span className="home-hero-sub">
        {summary?.balance >= 0 ? 'אתם בפלוס, כל הכבוד' : 'החודש במינוס, שווה להציץ בתובנות'}
      </span>
    </button>
  )
}
