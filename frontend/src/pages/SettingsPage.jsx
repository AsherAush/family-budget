import {
  AboutSection, AccountSection, AppearanceSection, DataSection,
} from '../components/settings/SettingsSections.jsx'
import AdminUsersPanel from '../components/settings/AdminUsersPanel.jsx'
import DeleteAccountPanel from '../components/settings/DeleteAccountPanel.jsx'
import HouseholdPanel from '../components/settings/HouseholdPanel.jsx'
import RemindersPanel from '../components/settings/RemindersPanel.jsx'
import Panel from '../components/ui/Panel.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { SettingsStack } from './SettingsPage.styles.js'

/**
 * Settings: account (email, logout, password) / appearance
 * (Light, Dark, System with previews) / data (CSV export scope,
 * learned category rules, danger zone) / about (shortcuts, credit).
 * No infrastructure copy in user-facing text.
 */
export default function SettingsPage({
  theme, onThemeChange, email, displayName, onLogout, onExport,
  onDeleteImported, onDeleteAll, onChangePassword,
  categoryRuleService, backupService, onRestored, onError, notify,
  authService, adminService, householdService,
  households, activeHouseholdId, activeHousehold, onSelectHousehold,
  refreshHouseholds, onStartTour, reminderService, importService,
}) {
  const { busy: exporting, run, isBusy } = useAsyncAction()
  const exportCsv = async () => {
    if (isBusy()) return
    try {
      await run(async () => { await onExport(); notify('הקובץ ירד') })
    } catch (e) { onError(e.message) }
  }

  return (
    <SettingsStack data-tour="page-settings">
      <AccountSection email={email} displayName={displayName} onLogout={onLogout}
        onChangePassword={onChangePassword} notify={notify} />
      <AppearanceSection theme={theme} onThemeChange={onThemeChange} />
      {householdService && (
        <HouseholdPanel householdService={householdService}
          households={households}
          activeHouseholdId={activeHouseholdId}
          activeHousehold={activeHousehold}
          onSelectHousehold={onSelectHousehold}
          refreshHouseholds={refreshHouseholds}
          onDataChanged={onRestored} notify={notify} onError={onError} />
      )}
      {authService && adminService && (
        <AdminUsersPanel authService={authService} adminService={adminService}
          notify={notify} onError={onError} />
      )}
      {reminderService && (
        <Panel title="תזכורות" icon="zap">
          <RemindersPanel reminderService={reminderService}
            notify={notify} onError={onError} />
        </Panel>
      )}
      <DataSection exporting={exporting} onExportCsv={exportCsv}
        categoryRuleService={categoryRuleService}
        backupService={backupService} importService={importService} onRestored={onRestored}
        onDeleteImported={onDeleteImported} onDeleteAll={onDeleteAll}
        onError={onError} notify={notify} />
      {authService && (
        <DeleteAccountPanel authService={authService} email={email}
          onLogout={onLogout} onError={onError} />
      )}
      <AboutSection onStartTour={onStartTour} />
    </SettingsStack>
  )
}
