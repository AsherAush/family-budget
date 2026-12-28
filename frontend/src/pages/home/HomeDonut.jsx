import DonutChart from '../../components/DonutChart.jsx'
import Icon from '../../components/icons/Icon.jsx'

export default function HomeDonut({ summary, onNavigate }) {
  return (
    <section className="panel reveal home-donut">
      <div className="panel-head">
        <h2><Icon name="donut" size={20} /> לאן הולך הכסף?</h2>
        <button className="ghost" onClick={() => onNavigate('monthly')}>לפירוט <Icon name="chevron-left" size={16} /></button>
      </div>
      {summary?.expense > 0
        ? <DonutChart data={(summary.by_category || []).slice(0, 5)} total={summary.expense} />
        : <p className="empty-state"><Icon name="donut" size={20} /> עדיין אין הוצאות החודש.<br />הוסף הוצאה מהירה למעלה, ונתחיל.</p>}
    </section>
  )
}
