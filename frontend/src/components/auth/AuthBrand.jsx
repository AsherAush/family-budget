import Icon from '../icons/Icon.jsx'
import { Logo, Tagline, Title } from '../LoginScreen.styles.js'

/** Brand identity shared by login / register / reset screens. */
export default function AuthBrand() {
  return (
    <>
      <Logo aria-hidden="true"><Icon name="home" size={34} /></Logo>
      <Title>התקציב שלנו</Title>
      <Tagline>ניהול תקציב משפחתי חכם, חודש אחרי חודש</Tagline>
    </>
  )
}
