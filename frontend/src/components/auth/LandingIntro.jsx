import Icon from '../icons/Icon.jsx'
import {
  Feature, FeatureIcon, FeatureText, FeatureTitle, Features,
  Headline, Intro, Kicker, Subline, TrustItem, TrustRow,
} from './LandingIntro.styles.js'

const FEATURES = [
  { icon: 'wallet', title: 'כל הכסף במקום אחד', text: 'הכנסות, הוצאות, תקציבים ויעדי חיסכון, בעברית ובלי אקסל.' },
  { icon: 'sparkles', title: 'קטגוריה אוטומטית', text: 'כותבים שם חנות, למשל אושר עד, והמערכת מזהה את הקטגוריה לבד.' },
  { icon: 'upload', title: 'ייבוא מהבנק וחשבוניות', text: 'מעלים דוח בנק או חשבונית, והתנועות נכנסות ומסווגות אוטומטית.' },
  { icon: 'chart', title: 'תובנות ותזכורות', text: 'השוואה לחודש קודם, חריגות תקציב ותזכורות במייל לפי בחירתכם.' },
]

/** Marketing intro for visitors arriving from Google. */
export default function LandingIntro() {
  return (
    <Intro aria-label="על התקציב שלנו">
      <Kicker>ניהול תקציב משפחתי בעברית</Kicker>
      <Headline>לדעת בדיוק לאן הכסף הולך, בלי מאמץ</Headline>
      <Subline>
        התקציב שלנו מרכז את כלכלת הבית במסך אחד ברור: מה נכנס, מה יצא,
        כמה נשאר, ולאן כדאי לכוון בחודש הבא. מתאים גם לזוגות, עם משק בית
        משותף וגם מערכת פרטית לכל אחד.
      </Subline>
      <Features>
        {FEATURES.map(f => (
          <Feature key={f.title}>
            <FeatureIcon aria-hidden="true"><Icon name={f.icon} size={20} /></FeatureIcon>
            <div>
              <FeatureTitle>{f.title}</FeatureTitle>
              <FeatureText>{f.text}</FeatureText>
            </div>
          </Feature>
        ))}
      </Features>
      <TrustRow>
        <TrustItem><Icon name="lock" size={15} /> הנתונים שלכם פרטיים, רק אתם רואים אותם</TrustItem>
        <TrustItem><Icon name="check" size={15} /> חשבון חדש נפתח אחרי אישור מנהל המערכת</TrustItem>
      </TrustRow>
    </Intro>
  )
}
