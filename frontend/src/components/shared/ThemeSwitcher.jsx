import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

export default function ThemeSwitcher({ compact = false, responsiveLabels = false }) {
  const { theme, setTheme } = useTheme()
  return <fieldset className={`flex gap-1 rounded-lg bg-surface-alt p-1 ${compact ? 'flex-col' : ''}`}>
    <legend className="sr-only">Appearance</legend>
    {[[Sun, 'light'], [Moon, 'dark'], [Monitor, 'system']].map(([Icon, value]) =>
      <button key={value} type="button" aria-label={`${value} theme`} aria-pressed={theme === value}
        onClick={() => setTheme(value)} title={`${value} theme`}
        className={`flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs capitalize ${theme === value ? 'bg-surface text-brand-text shadow-sm' : 'text-secondary'}`}>
        <Icon size={15} />{!compact && <span className={responsiveLabels ? 'hidden sm:inline' : undefined}>{value}</span>}
      </button>)}
  </fieldset>
}
