import { useState } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import { getStudents, getSkills, getLessons, createLesson, upsertLessonSkill, updateLesson } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/components/ui/sonner'
import { ChevronRight, Plus, ArrowLeft } from 'lucide-react'

export function LessonsPage() {
  const { T } = useTranslation()
  const { organization } = useAuth()
  const [students, setStudents] = useState<any[]>([])
  const [skills, setSkills] = useState<any[]>([])
  const [lessons, setLessons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [viewId, setViewId] = useState<string | null>(null)
  const [form, setForm] = useState({ student_id: '', lesson_date: '', start_time: '09:00', duration_minutes: 60, notes: '' })

  const orgId = organization?.id

  const load = async () => {
    if (!orgId) return
    setLoading(true)
    const [s, k, l] = await Promise.all([getStudents(orgId), getSkills(orgId), getLessons(orgId)])
    setStudents(s.filter((x: any) => x.status === 'active'))
    setSkills(k)
    setLessons(l)
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orgId) return
    try {
      await createLesson({
        organization_id: orgId, student_id: form.student_id,
        instructor_id: 'demo-user-instructor-0001', lesson_date: form.lesson_date,
        start_time: form.start_time, duration_minutes: Number(form.duration_minutes) || 60,
        notes: form.notes, status: 'planned',
      })
      toast.success(T('success'))
      setCreateOpen(false)
      setForm({ student_id: '', lesson_date: '', start_time: '09:00', duration_minutes: 60, notes: '' })
      await load()
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{T('lessons')}</h1>
          <p className="text-muted-">{orgId ? `École : ${organization?.name}` : 'Aucune école'}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus className="mr-2 h-4 w-4" /> {T('createLesson')}</Button>
      </div>
      <LessonCreateDialog form={form} setForm={setForm} open={createOpen} setOpen={setCreateOpen} students={students} onCreate={handleCreate} T={T} />
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-4 lg:col-span-3">
          <Card>
            <CardHeader><CardTitle className="text-sm font-medium">Leçons récentes</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lessons.slice(0, 8).map((l: any) => (
                  <button key={l.id} onClick={() => setViewId(l.id)} className="w-full flex items-center justify-between gap-2 p-3 rounded-lg border border-border hover:bg-accent transition-colors text-left">
                    <div><div className="font-medium text-sm">{l.student_name ?? l.student_id}</div><div className="text-xs text-muted-foreground">{l.lesson_date} · {l.start_time}</div></div>
                    <ChevronRight className="h-4 w-4 opacity-50" />
                  </button>
                ))}
                {lessons.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">{T('noData')}</p>}
              </div>
            </CardContent>
          </Card>
        </div>
        {viewId ? (
          <div className="md:col-span-8 lg:col-span-9"><LessonEvaluation lessonId={viewId} students={students} skills={skills} lessons={lessons} onBack={() => setViewId(null)} onClose={() => { setViewId(null); load() }} T={T} /></div>
        ) : null}
      </div>
    </div>
  )
}

function LessonCreateDialog({ form, setForm, open, setOpen, students, onCreate, T }: any) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <Card className="w-full max-w-md p-6 mx-4">
        <CardHeader><CardTitle>{T('createLesson')}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="student">{T('student')}</Label>
              <Select value={form.student_id} onValueChange={(v: any) => setForm({ ...form, student_id: v })}>
                <SelectTrigger id="student"><SelectValue placeholder="Élève" /></SelectTrigger>
                <SelectContent>{students.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.first_name} {s.last_name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2"><Label htmlFor="date">{T('lessonDate')}</Label><Input id="date" type="date" value={form.lesson_date} onChange={(e: any) => setForm({ ...form, lesson_date: e.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="time">{T('startTime')}</Label><Input id="time" type="time" value={form.start_time} onChange={(e: any) => setForm({ ...form, start_time: e.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="duration">{T('duration')}</Label><Input id="duration" type="number" value={String(form.duration_minutes)} onChange={(e: any) => setForm({ ...form, duration_minutes: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="notes">{T('notes')}</Label><Input id="notes" value={form.notes} onChange={(e: any) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" /></div>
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

function LessonEvaluation({ lessonId, students, skills, lessons, onBack, onClose, T }: any) {
  const lesson = lessons.find((l: any) => l.id === lessonId)
  const [saved, setSaved] = useState<boolean>(false)
  const [scores, setScores] = useState<Record<string, number>>({})

  const student = students.find((s: any) => s.id === lesson?.student_id)

  const skillList = skills

  const handleScore = (skillId: string, score: number) => {
    setScores({ ...scores, [skillId]: score })
  }

  const handleSave = async () => {
    if (!lesson) return
    try {
      await Promise.all(Object.entries(scores).map(([skillId, score]) =>
        upsertLessonSkill(lessonId, skillId, Number(score), 'demo-user-instructor-0001')
      ))
      await updateLesson(lessonId, { status: 'completed' })
      setSaved(true)
      toast.success('Évaluations enregistrées')
    } catch (err: any) { toast.error(err.message ?? T('error')) }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onBack}><ArrowLeft className="h-3 w-3 mr-1" /> Retour</Button>
            <Button variant="outline" size="sm" onClick={onClose}>Fermer</Button>
          </div>
          <h2 className="text-xl font-bold">{student ? `${student.first_name} ${student.last_name}` : lesson?.student_id}</h2>
          <p className="text-xs text-muted-foreground">{lesson?.lesson_date} · {lesson?.start_time}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="destructive" disabled={!saved} onClick={handleSave}>Enregistrer les évaluations</Button>
        </div>
      </CardHeader>
      <CardContent>
        {saved ? (
          <div className="text-center py-8 text-green-700 font-medium">Évaluations enregistrées avec succès.</div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Évaluez chaque compétence sur une échelle de 1 à 5.</p>
            <div className="space-y-2">
              {skillList.map((s: any) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-background">
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.category}</div>
                  </div>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map((v) => (
                      <button key={v} onClick={() => handleScore(s.id, v)} className={`w-8 h-8 rounded-md border ${scores[s.id]===v?'bg-primary text-primary-foreground border-primary':'bg-background text-muted-foreground border-border hover:bg-accent'}`}>{v}</button>
                    ))}
                  </div>
                </div>
              ))}
              {skillList.length === 0 && <p className="text-xs text-muted-foreground">Aucune compétence disponible.</p>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

