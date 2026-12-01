import { useState } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import { getStudents, createStudent, archiveStudent } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/sonner'
import { UserPlus, Archive } from 'lucide-react'

export function StudentsPage() {
  const { T } = useTranslation()
  const { organization, canManageStudents } = useAuth()
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', license_category: 'B', instructor_id: '' })

  const orgId = organization?.id

  const load = async () => {
    if (!orgId) return
    setLoading(true)
    setStudents(await getStudents(orgId))
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId || !canManageStudents) return
    try {
      await createStudent({ ...form, organization_id: orgId, instructor_id: form.instructor_id || null })
      toast.success(T('success'))
      setOpen(false)
      setForm({ first_name: '', last_name: '', email: '', phone: '', license_category: 'B', instructor_id: '' })
      await load()
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  const handleArchive = async (id: string) => {
    if (!window.confirm(T('archive'))) return
    try {
      await archiveStudent(id)
      toast.success('Élève archivé')
      await load()
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{T('students')}</h1>
          <p className="text-muted-">{orgId ? `École : ${organization?.name}` : 'Aucune école'}</p>
        </div>
        <Button onClick={() => setOpen(true)} disabled={!canManageStudents}>
          <UserPlus className="mr-2 h-4 w-4" /> {T('createStudent')}
        </Button>
      </div>

      <StudentDialog form={form} setForm={setForm} open={open} setOpen={setOpen} onCreate={handleCreate} canManage={canManageStudents} T={T} />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat title={T('students')} value={students.length} />
        <Stat title="Actifs" value={students.filter((s) => s.status === 'active').length} />
        <Stat title="Archivés" value={students.filter((s) => s.status === 'archived').length} />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Liste des élèves</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b border-border"><th className="pb-2 text-muted-foreground">Nom</th><th className="pb-2 text-muted-foreground">Téléphone</th><th className="pb-2 text-muted-foreground">Permis</th><th className="pb-2 text-muted-foreground">Dossier</th><th className="pb-2 text-muted-foreground">Statut</th><th className="pb-2 text-muted-foreground" /></tr></thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b border-border">
                    <td className="py-3"><div className="font-medium">{s.first_name} {s.last_name}</div><div className="text-xs text-muted-foreground">{s.email ?? '—'}</div></td>
                    <td className="py-3">{s.phone ?? '—'}</td><td className="py-3">{s.license_category ?? '—'}</td><td className="py-3">{s.file_number ?? '—'}</td>
                    <td className="py-3"><span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.status==='active'?'bg-green-500/10 text-green-700 border-green-500/20':'bg-muted text-muted-foreground border-border'}`}>{s.status==='active'?T('active'):T('archived')}</span></td>
                    <td className="py-3 text-right"><Button variant="outline" size="sm" onClick={()=>handleArchive(s.id)} disabled={!canManageStudents}><Archive className="mr-1.5 h-3 w-3"/>{T('archive')}</Button></td>
                  </tr>
                ))}
                {students.length===0 && <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">{T('noData')}</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-sm font-medium">{value}</CardTitle><CardContent><p className="text-xs text-muted-foreground">{title}</p></CardContent></CardHeader>
    </Card>
  )
}

function StudentDialog({ form, setForm, open, setOpen, onCreate, canManage, T }: any) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <Card className="w-full max-w-md p-6 mx-4">
        <CardHeader>
          <CardTitle>{T('createStudent')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name">{T('name')}</Label>
                <Input id="first_name" value={form.first_name} onChange={(e: any) => setForm({ ...form, first_name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Nom de famille</Label>
                <Input id="last_name" value={form.last_name} onChange={(e: any) => setForm({ ...form, last_name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{T('phone')}</Label>
                <Input id="phone" type="tel" value={form.phone} onChange={(e: any) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="license_category">{T('licenseCategory')}</Label>
                <Input id="license_category" value={form.license_category} onChange={(e: any) => setForm({ ...form, license_category: e.target.value })} />
              </div>
            </div>
            {canManage && (
              <div className="space-y-2">
                <Label htmlFor="instructor_id">{T('assignInstructor')}</Label>
                <Input id="instructor_id" value={form.instructor_id} placeholder="ID instructeur (optionnel)" onChange={(e: any) => setForm({ ...form, instructor_id: e.target.value })} />
              </div>
            )}
            <CardFooter className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{T('cancel')}</Button>
              <Button type="submit" disabled={!canManage}>{T('save')}</Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

