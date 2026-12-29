import { useState } from 'react'
import { MOBILE_MORE_KEYS, PAGE_META } from '../../domain/constants.js'
import Icon from '../icons/Icon.jsx'
import Dialog from '../ui/Dialog.jsx'
import {
  BarIcon, BarItem, BarLabel, BottomBar, CenterButton, CenterLabel,
  CenterWrap, MoreAccount, MoreDivider, MoreItem, MoreItemLabel, MoreList,
} from './MobileNav.styles.js'

const PRIMARY = ['home', 'monthly', 'insights']

function BarNavItem({ pageKey, page, onNavigate }) {
  const { icon, label } = PAGE_META[pageKey]
  const active = page === pageKey
  return (
    <BarItem
      $active={active}
      onClick={() => onNavigate(pageKey)}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
    >
      <BarIcon $active={active}><Icon name={icon} size={21} /></BarIcon>
      <BarLabel>{label}</BarLabel>
    </BarItem>
  )
}

/**
 * Mobile bottom navigation: בית · חודשי · [＋ הוספה] · תובנות · עוד.
 * "עוד" opens a sheet (shared Dialog: trap/Esc/focus-restore) with
 * the remaining destinations, account email and logout. Safe-area
 * aware; active state is pill + bold, never color-only.
 */
export default function MobileNav({ page, onNavigate, onAddTransaction, email, onLogout }) {
  const [moreOpen, setMoreOpen] = useState(false)
  const moreActive = MOBILE_MORE_KEYS.includes(page)

  const go = key => {
    setMoreOpen(false)
    onNavigate(key)
  }

  return (
    <>
      <BottomBar aria-label="ניווט ראשי">
        <BarNavItem pageKey={PRIMARY[0]} page={page} onNavigate={onNavigate} />
        <BarNavItem pageKey={PRIMARY[1]} page={page} onNavigate={onNavigate} />
        <CenterWrap>
          <CenterButton onClick={onAddTransaction} aria-label="הוספת תנועה">
            <Icon name="plus" size={26} />
          </CenterButton>
          <CenterLabel aria-hidden="true">הוספה</CenterLabel>
        </CenterWrap>
        <BarNavItem pageKey={PRIMARY[2]} page={page} onNavigate={onNavigate} />
        <BarItem
          $active={moreActive}
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          aria-label="עוד אפשרויות ניווט"
        >
          <BarIcon $active={moreActive}><Icon name="more-horizontal" size={21} /></BarIcon>
          <BarLabel>עוד</BarLabel>
        </BarItem>
      </BottomBar>

      {moreOpen && (
        <Dialog open onClose={() => setMoreOpen(false)} title="עוד" icon="more-horizontal">
          {email && (
            <MoreAccount>
              מחובר כ־<bdi dir="ltr">{email}</bdi>
            </MoreAccount>
          )}
          <MoreList>
            {MOBILE_MORE_KEYS.map(key => {
              const { icon, label } = PAGE_META[key]
              const active = page === key
              return (
                <MoreItem
                  key={key}
                  $active={active}
                  onClick={() => go(key)}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon name={icon} size={20} />
                  <MoreItemLabel>{label}</MoreItemLabel>
                  {active
                    ? <Icon name="check" size={18} />
                    : <Icon name="chevron-left" size={18} />}
                </MoreItem>
              )
            })}
            <MoreDivider />
            <MoreItem
              $danger
              onClick={() => { setMoreOpen(false); onLogout() }}
            >
              <Icon name="log-out" size={20} />
              <MoreItemLabel>יציאה מהחשבון</MoreItemLabel>
            </MoreItem>
          </MoreList>
        </Dialog>
      )}
    </>
  )
}
