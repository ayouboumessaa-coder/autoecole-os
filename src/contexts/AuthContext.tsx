import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database'
import type { Role, MembershipRole } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type Membership = Database['public']['Tables']['memberships']['Row']
type Organization = Database['public']['Tables']['organizations']['Row']

interface AuthContextType {
  user: any | null
  profile: Profile | null
  memberships: Membership[]
  organization: Organization | null
  role: Role | null
  membershipRole: MembershipRole | null
  isLoading: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: any }>
  createOrganization: (values: {
    name: string
    ice?: string
    email?: string
    phone?: string
    address?: string
    city?: string
  }) => Promise<{ data: any; error: any }>
  setOrganization: (org: Organization | null) => void
  hasRole: (roles: Role[]) => boolean
  hasMembershipRole: (roles: MembershipRole[]) => boolean
  canManageStudents: boolean
  canManageLessons: boolean
  canViewAnalytics: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const role: Role | null = profile?.role ?? null
  const membershipRole: MembershipRole | null =
    memberships.find((m) => m.organization_id === organization?.id)?.role ??
    null

  const isAuthenticated = !!user
  const canManageStudents = ['school_manager', 'instructor'].includes(
    membershipRole ?? '',
  )
  const canManageLessons = ['school_manager', 'instructor'].includes(
    membershipRole ?? '',
  )
  const canViewAnalytics =
    ['platform_admin', 'school_manager'].includes(membershipRole ?? '') ||
    role === 'platform_admin'

  const fetchProfile = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single()
    setProfile(data ?? null)
  }, [])

  const fetchMemberships = useCallback(async (uid: string) => {
    const { data } = await supabase.from('memberships')
      .select('*')
      .eq('user_id', uid)
    setMemberships(data ?? [])
  }, [])

  const fetchOrganization = useCallback(async (orgId: string | null) => {
    if (!orgId) {
      setOrganization(null)
      return
    }
    const { data } = await supabase.from('organizations')
      .select('*')
      .eq('id', orgId)
      .single()
    setOrganization(data ?? null)
  }, [])

  useEffect(() => {
    setIsLoading(true)
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null
      setUser(u)
      if (u) {
        await fetchProfile(u.id)
        await fetchMemberships(u.id)
        const firstOrg = (await supabase
          .from('memberships')
          .select('organization_id')
          .eq('user_id', u.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()) as any
        await fetchOrganization(firstOrg.data?.organization_id ?? null)
      } else {
        setProfile(null)
        setMemberships([])
        setOrganization(null)
      }
      setIsLoading(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const u = session?.user ?? null
        setUser(u)
        if (u) {
          await fetchProfile(u.id)
          await fetchMemberships(u.id)
          const firstOrg = (await supabase
            .from('memberships')
            .select('organization_id')
            .eq('user_id', u.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()) as any
          await fetchOrganization(firstOrg.data?.organization_id ?? null)
        } else {
          setProfile(null)
          setMemberships([])
          setOrganization(null)
        }
        setIsLoading(false)
      },
    )
    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [fetchProfile, fetchMemberships, fetchOrganization])

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      return { error }
    },
    [],
  )

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setMemberships([])
    setOrganization(null)
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error }
  }, [])

  const createOrganization = useCallback(
    async (values) => {
      const { data: org, error } = await supabase
        .from('organizations')
        .insert({
          name: values.name,
          ice: values.ice ?? null,
          email: values.email ?? null,
          phone: values.phone ?? null,
          address: values.address ?? null,
          city: values.city ?? null,
        })
        .select()
        .single()
      if (error || !org) return { data: null, error }

      if (user) {
        await supabase.from('memberships').insert({
          user_id: user.id,
          organization_id: org.id,
          role: 'school_manager',
        })
        await fetchOrganization(org.id)
        setMemberships((prev) => [
          ...prev,
          {
            id: '',
            user_id: user.id,
            organization_id: org.id,
            role: 'school_manager',
            created_at: '',
          },
        ])
      }
      return { data: org, error: null }
    },
    [user, fetchOrganization],
  )

  const hasRole = useCallback((roles: Role[]) => roles.includes(role ?? ''), [
    role,
  ])
  const hasMembershipRole = useCallback(
    (roles: MembershipRole[]) => roles.includes(membershipRole ?? ''),
    [membershipRole],
  )

  const value = {
    user,
    profile: profile ?? null,
    memberships: memberships ?? [],
    organization: organization ?? null,
    role: role ?? null,
    membershipRole: membershipRole ?? null,
    isLoading,
    isAuthenticated,
    signIn,
    signOut,
    resetPassword,
    createOrganization,
    setOrganization: (org: Organization | null) => setOrganization(org),
    hasRole,
    hasMembershipRole,
    canManageStudents,
    canManageLessons,
    canViewAnalytics,
  }

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}