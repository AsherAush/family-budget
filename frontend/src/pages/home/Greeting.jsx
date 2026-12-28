import Icon from '../../components/icons/Icon.jsx'
import { monthLabel } from '../../utils/format.js'

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return { text: 'לילה טוב', icon: 'moon' }
  if (h < 12) return { text: 'בוקר טוב', icon: 'sun' }
  if (h < 17) return { text: 'צהריים טובים', icon: 'sun' }
  if (h < 21) return { text: 'ערב טוב', icon: 'sunset' }
  return { text: 'לילה טוב', icon: 'moon' }
}

const hebrewDate = () => new Intl.DateTimeFormat('he-IL', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(new Date())

export default function Greeting({ month }) {
  const { text, icon } = greeting()
  return (
    <div className="home-greeting reveal">
      <h2><Icon name={icon} size={24} /> {text}</h2>
      <p className="muted">{hebrewDate()} · {monthLabel(month)}</p>
    </div>
  )
}
