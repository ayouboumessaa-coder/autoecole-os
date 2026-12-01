import { useState, useEffect } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import { getSkills, putSkill, deleteSkill } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { toast } from '@/components/ui/sonner'
import { Plus, Trash2 } from 'lucide-react'

export function SkillsPage() {
  const { T } = useTranslation()
  const { organization } = useAuth()
  const [skills, setSkills] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '', category: '', license_categories: 'B', is_active: true })

  const orgId = organization?.id

  const load = async () => {
    if (!orgId) return
    setLoading(true)
    const all = await getSkills(orgId)
    setSkills(all)
    setLoading(false)
  }

  useEffect(() => { load() }, [orgId])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId) return
    try {
      const skill = {
        name: form.name,
        description: form.description,
        category: form.category,
        license_categories: form.license_categories.split(',').map((c: string) => c.trim()).filter(Boolean),
        evaluation_criteria: form.description,
        is_active: form.is_active,
        organization_id: orgId,
      } as any
      if (editing) {
        await putSkill({ ...skill, id: editing })
      } else {
        await putSkill({ ...skill, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      }
      toast.success(T('success'))
      setOpen(false)
      setEditing(null)
      setForm({ name: '', description: '', category: '', license_categories: 'B', is_active: true })
      await load()
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer cette compétence ?')) return
    try {
      await deleteSkill(id)
      await load()
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{T('skillCatalog')}</h1>
          <p className="text-muted-">{orgId ? `École : ${organization?.name}` : 'Aucune école'}</p>
        </div>
        <Button onClick={() => { setEditing(null); setForm({ name: '', description: '', category: '', license_categories: 'B', is_active: true }); setOpen(true) }}>
          <Plus className="mr-2 h-4 w-4" /> Nouvelle compétence
        </Button>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Compétences du catalogue</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left border-b border-border"><th className="pb-2 text-muted-foreground">Compétence</th><th className="pb-2 text-muted-foreground">Catégorie</th><th className="pb-2 text-muted-foreground">Permis</th><th className="pb-2 text-muted-foreground">État</th><th className="pb-2 text-muted-foreground" /></tr></thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s.id} className="border-b border-border">
                    <td className="py-3">{s.name}</td>
                    <td className="py-3">{s.category}</td>
                    <td className="py-3 text-xs">{s.license_categories?.join(', ') ?? '—'}</td>
                    <td className="py-3">
                      <button onClick={() => putSkill({ ...s, is_active: !s.is_active }).then(() => load())} className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.is_active?'bg-green-500/10 text-green-700 border-green-500/20':'bg-muted text-muted-foreground border-border'}`}>
                        {s.is_active ? T('active') : 'Inactif'}
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => { setEditing(s.id); setForm({ name: s.name, description: s.description, category: s.category, license_categories: (s.license_categories || []).join(', '), is_active: s.is_active }); setOpen(true) }}>Modifier</Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(s.id)}><Trash2 className="mr-1 h-3 w-3" /></Button>
                    </td>
                  </tr>
                ))}
                {skills.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">{T('noData')}</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <Card className="w-full max-w-md p-6 mx-4">
            <CardHeader><CardTitle>{editing ? 'Modifier la compétence' : 'Nouvelle compétence'}</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="name">{T('skill')}</Label><Input id="name" value={form.name} onChange={(e: any) => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="category">{T('category')}</Label><Input id="category" value={form.category} onChange={(e: any) => setForm({ ...form, category: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="license_categories">{T('licenseCategories')}</Label><Input id="license_categories" value={form.license_categories} onChange={(e: any) => setForm({ ...form, license_categories: e.target.value })} placeholder="B, A1, A2" /></div>
                <div className="space-y-2"><Label htmlFor="description">{T('evaluationCriteria')}</Label><Input id="description" value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={(e: any) => setForm({ ...form, is_active: e.target.checked })} />
                    {T('isActive')}
                  </label>
                </div>
                <CardFooter className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>{T('cancel')}</Button>
                  <Button type="submit">{T('save')}</Button>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

