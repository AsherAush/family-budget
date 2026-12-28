/** Theme objects (styled-components): same colors as the former CSS tokens.
    accent/red are text-on-panel colors; accentStrong/redStrong are the
    darker filled-surface variants so white text on them clears WCAG AA
    (4.5:1) in every theme. Light amber is darkened for the same reason. */
const base = { radius: '20px' }
export const themes = {
  light: { ...base, colorScheme: 'light', bg: '#f8f9fa', panel: '#ffffff', panel2: '#ffffff',
    border: '#e8eaed', text: '#202124', muted: '#5f6368', green: '#188038', red: '#d93025',
    blue: '#1a73e8', amber: '#b06000', accent: '#1a73e8', accentHover: '#1765cc',
    accentStrong: '#1765cc', redStrong: '#c5221f',
    accentSoft: '#e8f0fe', violet: '#1a73e8', inputBg: '#ffffff', hover: '#f1f3f4',
    rowHover: '#f8f9fa', rowBorder: '#eef0f2', topbar: 'rgba(255,255,255,.94)',
    tabsBg: '#f1f3f4', shadow: 'rgba(60,64,67,.10)', track: '#e8eaed' },
  dark: { ...base, colorScheme: 'dark', bg: '#000000', panel: '#1c1c1e', panel2: '#2c2c2e',
    border: '#38383a', text: '#f5f5f7', muted: '#98989f', green: '#30d158', red: '#ff453a',
    blue: '#0a84ff', amber: '#ff9f0a', accent: '#0a84ff', accentHover: '#409cff',
    accentStrong: '#0071e3', redStrong: '#d70015',
    accentSoft: 'rgba(10,132,255,.20)', violet: '#0a84ff', inputBg: '#2c2c2e', hover: '#3a3a3c',
    rowHover: '#242426', rowBorder: '#2e2e30', topbar: 'rgba(22,22,23,.92)',
    tabsBg: '#2c2c2e', shadow: 'rgba(0,0,0,.45)', track: '#3a3a3c' },
  ocean: { ...base, colorScheme: 'dark', bg: '#0e1822', panel: '#182633', panel2: '#1f3142',
    border: '#2b4256', text: '#eef6fb', muted: '#9db8c9', green: '#34c759', red: '#ff6961',
    blue: '#64d2ff', amber: '#ffd60a', accent: '#0a84ff', accentHover: '#409cff',
    accentStrong: '#0071e3', redStrong: '#d70015',
    accentSoft: 'rgba(100,210,255,.18)', violet: '#64d2ff', inputBg: '#1f3142', hover: '#294257',
    rowHover: '#1d2f3f', rowBorder: '#24394c', topbar: 'rgba(14,24,34,.94)',
    tabsBg: '#1f3142', shadow: 'rgba(0,0,0,.4)', track: '#2b4256' },
  sunset: { ...base, colorScheme: 'dark', bg: '#1d1411', panel: '#2b1f1a', panel2: '#382822',
    border: '#4a362d', text: '#fdf3ec', muted: '#c9a894', green: '#30d158', red: '#ff6961',
    blue: '#64d2ff', amber: '#ff9f0a', accent: '#f4511e', accentHover: '#ff7043',
    accentStrong: '#d63a00', redStrong: '#d70015',
    accentSoft: 'rgba(244,81,30,.20)', violet: '#ff8a65', inputBg: '#382822', hover: '#46332b',
    rowHover: '#32241e', rowBorder: '#3e2d25', topbar: 'rgba(29,20,17,.94)',
    tabsBg: '#382822', shadow: 'rgba(0,0,0,.4)', track: '#4a362d' },
  forest: { ...base, colorScheme: 'dark', bg: '#101711', panel: '#1b261d', panel2: '#243329',
    border: '#33463a', text: '#eff7f0', muted: '#a3bda9', green: '#30d158', red: '#ff6961',
    blue: '#64d2ff', amber: '#ffd60a', accent: '#2e9e4f', accentHover: '#43b968',
    accentStrong: '#1e7e34', redStrong: '#d70015',
    accentSoft: 'rgba(46,158,79,.22)', violet: '#66bb6a', inputBg: '#243329', hover: '#2e4234',
    rowHover: '#202e23', rowBorder: '#2a3d2f', topbar: 'rgba(16,23,17,.94)',
    tabsBg: '#243329', shadow: 'rgba(0,0,0,.4)', track: '#33463a' },
}
export const THEME_META = [
  ['dark', 'כהה פרימיום', 'moon'], ['light', 'בהיר נקי', 'sun'],
  ['ocean', 'אוקיינוס', 'waves'], ['sunset', 'שקיעה', 'sunset'],
  ['forest', 'ירוק רגוע', 'sprout'],
]
