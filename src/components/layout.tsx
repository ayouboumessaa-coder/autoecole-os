import { useEffect, useState } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTranslation } from '@/i18n/useTranslation'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getOrganizations } from '@/lib/data'
import {
  LogOut,
  User,
  School,
  GraduationCap,
  Calendar,
  FileText,
  BarChart3,
  Settings,
  ShieldAlert,
  LayoutDashboard,
  ArrowLeft,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: ('school_manager' | 'instructor' | 'student' | 'platform_admin')[]
}

export function Layout({ lang }: { lang: string }) {
  const { user, profile, signOut, organization, role, membershipRole } = useAuth()
  const { T, setLang, rtl } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [orgs, setOrgs] = useState<any[]>([])

  const loadOrgs = async () => {
    try { setOrgs(await getOrganizations()) } catch { /* no storage yet */ }
  }

  // Auto-select the first organization when no real session exists (demo mode)
  useEffect(() => {
    loadOrgs()
    if (!organization && orgs.length > 0) {
      setOrganization(orgs[0])
    }
  }, [])

  const navItems: NavItem[] = [
    { label: 'dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['school_manager', 'instructor', 'student', 'platform_admin'] },
    { label: 'students', href: '/students', icon: GraduationCap, roles: ['school_manager', 'instructor', 'platform_admin'] },
    { label: 'lessons', href: '/lessons', icon: Calendar, roles: ['school_manager', 'instructor', 'platform_admin'] },
    { label: 'passport', href: '/passport', icon: FileText, roles: ['school_manager', 'instructor', 'student', 'platform_admin'] },
    { label: 'analytics', href: '/analytics', icon: BarChart3, roles: ['school_manager', 'platform_admin'] },
    { label: 'skillCatalog', href: '/skills', icon: ShieldAlert, roles: ['school_manager', 'instructor', 'platform_admin'] },
    { label: 'settings', href: '/settings', icon: Settings, roles: ['school_manager', 'platform_admin'] },
  ]

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  }, [lang, rtl])

  return (
    <div className="flex h-screen overflow-hidden">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 flex flex-col',
          rtl ? '-translate-x-full' : 'translate-x-0',
          !sidebarOpen && (rtl ? 'translate-x-0' : '-translate-x-full'),
          `md:${rtl ? 'translate-x-0' : 'translate-x-0'} md:static md:translate-x-0`,
        )}
        aria-label="Navigation"
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
              DP
            </div>
            <span className="font-semibold text-lg tracking-tight">
              DRIVEPULSE
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 -m-1"
            aria-label="Close menu"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {navItems
            .filter((item) => item.roles.includes(membershipRole as any))
            .map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  location.pathname === item.href
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <item.icon className="h-4 w-4" />
                {T(item.label)}
              </Link>
            ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground block">{T('school')}</label>
            <select
              value={organization?.id ?? ''}
              onChange={(e) => {
                const sel = orgs.find((o) => o.id === e.target.value)
                setOrganization(sel ?? null)
              }}
              className="w-full text-xs border border-input rounded-md px-2 py-1 bg-background"
            >
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
          </div>
          <div className="text-xs text-muted-foreground mb-2">
            {organization?.name ?? '—'}
          </div>
          <div className="text-xs text-muted-foreground mb-3">
            {T('role')}: {membershipRole ?? '—'}
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            className="w-full flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" /> {T('logout')}
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        <header className="flex-none border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4 py-3 flex items-center justify-between gap-2 md:hidden">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-1 -m-1 rounded-md hover:bg-accent"
            aria-label="Open menu"
          >
            <span className="sr-only">Open menu</span>
            <div className="w-6 h-0.5 bg-current"></div>
            <div className="w-6 h-0.5 bg-current mt-1"></div>
            <div className="w-6 h-0.5 bg-current mt-1"></div>
          </button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
              DP
            </div>
            <span className="font-semibold text-lg tracking-tight">
              DRIVEPULSE
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as any)}
              className="text-xs border border-input rounded-md px-2 py-1 bg-background"
              aria-label={T('language')}
            >
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
            <button
              onClick={handleLogout}
              className="text-xs border border-input rounded-md px-2 py-1 bg-background hover:bg-accent"
              aria-label={T('logout')}
            >
              {T('logout')}
            </button>
          </div>
        </header>

        <header className="hidden md:flex items-center justify-between border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/40 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
              DP
            </div>
            <div>
              <span className="font-semibold text-lg tracking-tight">
                DRIVEPULSE
              </span>
              <p className="text-xs text-muted-foreground">
                {T('tagline')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="hidden md:inline text-sm text-muted-foreground">
              {organization?.name ?? '—'}
            </span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as any)}
              className="text-sm border border-input rounded-md px-2 py-1 bg-background"
              aria-label={T('language')}
            >
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
            <div className="flex items-center gap-1 text-sm">
              <User className="h-4 w-4" />
              <span className="text-muted-foreground">
                {profile?.full_name ?? user?.email ?? 'Utilisateur'}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              {T('logout')}
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
