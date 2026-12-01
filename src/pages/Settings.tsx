import { useState } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import { getOrganizations } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/sonner'
import { Plus } from 'lucide-react'

export function SettingsPage() {
  const { T } = useTranslation()
  const { organization, createOrganization, setOrganization, membershipRole } = useAuth()
  const [orgs, setOrgs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', ice: '', email: '', phone: '', address: '', city: '' })

  const load = async () => {
    setOrgs(await getOrganizations())
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data } = await createOrganization({
        name: form.name, ice: form.ice, email: form.email, phone: form.phone,
        address: form.address, city: form.city,
      })
      if (data) {
        toast.success(T('success'))
        setOpen(false)
        setForm({ name: '', ice: '', email: '', phone: '', address: '', city: '' })
        await load()
      }
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{T('settings')}</h1>
          <p className="text-muted-">{T('createSchool')}</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" /> {T('createSchool')}</Button>
      </div>

      <OrgDialog form={form} setForm={setForm} open={open} setOpen={setOpen} onCreate={handleCreate} T={T} />

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Écoles configurées</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {orgs.map((o) => (
              <div key={o.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors">
                <div>
                  <div className="font-medium">{o.name}</div>
                  <div className="text-xs text-muted-foreground">{o.ice ?? '—'} · {o.city ?? '—'}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setOrganization(o)}>
                  {organization?.id === o.id ? 'Sélectionnée' : 'Sélectionner'}
                </Button>
              </div>
            ))}
            {orgs.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">Aucune école configurée.</p>}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            École actuelle: <b>{organization?.name ?? 'Aucune'}</b> (rôle: {membershipRole ?? '—'})
          </p>
          <p className="text-xs text-muted-foreground">
            Mode démo : les données sont stockées localement (IndexedDB). Pour le
            déploiement production, connectez Supabase (voir README).
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function OrgDialog({ form, setForm, open, setOpen, onCreate, T }: any) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <Card className="w-full max-w-md p-6 mx-4">
        <CardHeader><CardTitle>{T('createSchool')}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="name">{T('schoolName')}</Label><Input id="name" value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="ice">ICE</Label><Input id="ice" value={form.ice} onChange={(e: any) => setForm({ ...form, ice: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="email">{T('email')}</Label><Input id="email" type="email" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="phone">{T('phone')}</Label><Input id="phone" type="tel" value={form.phone} onChange={(e: any) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="city">Ville</Label><Input id="city" value={form.city} onChange={(e: any) => setForm({ ...form, city: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="address">Adresse</Label><Input id="address" value={form.address} onChange={(e: any) => setForm({ ...form, address: e.target.value })} /></div>
            <CardFooter className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{T('cancel')}</Button>
              <Button type="submit">{T('save')}</Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

