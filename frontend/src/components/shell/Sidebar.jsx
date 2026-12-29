import { useState } from 'react'
import { NAV_GROUPS, PAGE_META } from '../../domain/constants.js'
import Icon from '../icons/Icon.jsx'
import HouseholdSwitcher from './HouseholdSwitcher.jsx'
import {
  AccountRow, AccountText, AddButton, Aside, Avatar, Brand, BrandText,
  GroupLabel, LogoMark, LogoutButton, NavItem, NavItemLabel, NavScroll,
  SidebarFoot,
} from './Sidebar.styles.js'

const COLLAPSED_KEY = 'sidebar-collapsed'

function SidebarItem({ pageKey, page, onNavigate }) {
  const { icon, label } = PAGE_META[pageKey]
  const active = page === pageKey
  return (
    <NavItem
      data-tour={`nav-${pageKey}`}
      className="sb-item"
      $active={active}
      onClick={() => onNavigate(pageKey)}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      title={label}
    >
      <Icon name={icon} size={20} />
      <NavItemLabel className="sb-hide">{label}</NavItemLabel>
    </NavItem>
  )
}

/**
 * Desktop right-hand (RTL start) sidebar: brand (subtitle = active
 * workspace name), workspace switcher when the user has more than
 * one household, prominent global add (disabled for viewers),
 * grouped navigation, settings + account + logout at the foot.
 * Collapses to an icon rail (toggle persisted; tablet range
 * auto-collapses in CSS). Theme lives in Settings only — no picker
 * duplication here or in the top bar. Hidden on mobile, where
 * MobileNav takes over.
 */
export default function Sidebar({
  page, onNavigate, onAddTransaction, displayName, onLogout,
  households, activeHouseholdId, activeHousehold, onSelectHousehold, isViewer,
  onStartTour,
}) {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === '1')
  const toggle = () => {
    setCollapsed(current => {
      localStorage.setItem(COLLAPSED_KEY, current ? '0' : '1')
      return !current
    })
  }
  const toggleLabel = collapsed ? 'הרחבת סרגל הצד' : 'כיווץ סרגל הצד'

  return (
    <Aside $collapsed={collapsed} data-tour="nav">
      <Brand className="sb-brand">
        <LogoMark aria-hidden="true"><Icon name="home" size={21} /></LogoMark>
        <BrandText className="sb-hide">
          <strong>התקציב שלנו</strong>
          <small>
            {activeHousehold?.name && activeHousehold.name !== 'התקציב שלנו'
              ? activeHousehold.name : 'תקציב משפחתי'}
          </small>
        </BrandText>
      </Brand>

      <HouseholdSwitcher
        className="sb-hide"
        households={households}
        activeId={activeHouseholdId}
        activeHousehold={activeHousehold}
        onSelect={onSelectHousehold}
      />

      <AddButton
        data-tour="add"
        className="sb-add"
        onClick={onAddTransaction}
        disabled={isViewer}
        aria-label="הוספת תנועה"
        title={isViewer ? 'צפייה בלבד — אי אפשר להוסיף תנועות' : 'הוספת תנועה'}
      >
        <Icon name="plus" size={20} />
        <span className="sb-hide">הוספת תנועה</span>
      </AddButton>

      <NavScroll aria-label="ניווט ראשי">
        {NAV_GROUPS.map(group => (
          <div key={group.label} role="group" aria-label={group.label}>
            <GroupLabel className="sb-group-label" aria-hidden="true">
              {group.label}
            </GroupLabel>
            {group.keys.map(key => (
              <SidebarItem key={key} pageKey={key} page={page} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </NavScroll>

      <SidebarFoot>
        <SidebarItem pageKey="guide" page={page} onNavigate={onNavigate} />
        <NavItem
          className="sb-item"
          onClick={onStartTour}
          aria-label="סיור מודרך"
          title="סיור מודרך"
        >
          <Icon name="sparkles" size={20} />
          <NavItemLabel className="sb-hide">סיור מודרך</NavItemLabel>
        </NavItem>
        <SidebarItem pageKey="settings" page={page} onNavigate={onNavigate} />
        <NavItem
          className="sb-item sb-toggle"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <Icon name={collapsed ? 'chevrons-right' : 'chevrons-left'} size={20} />
          <NavItemLabel className="sb-hide">כיווץ הסרגל</NavItemLabel>
        </NavItem>
        <AccountRow className="sb-account">
          <Avatar aria-hidden="true">
            {displayName ? displayName.charAt(0).toUpperCase() : <Icon name="wallet" size={17} />}
          </Avatar>
          <AccountText className="sb-hide">
            <strong>{displayName || 'החשבון שלי'}</strong>
            <small>מחובר</small>
          </AccountText>
          <LogoutButton
            className="sb-hide"
            onClick={onLogout}
            aria-label="יציאה מהחשבון"
            title="יציאה מהחשבון"
          >
            <Icon name="log-out" size={19} />
          </LogoutButton>
        </AccountRow>
        <NavItem
            className="sb-item sb-only-collapsed"
            onClick={onLogout}
            aria-label="יציאה מהחשבון"
            title="יציאה מהחשבון"
          >
            <Icon name="log-out" size={20} />
        </NavItem>
      </SidebarFoot>
    </Aside>
  )
}
