import { useState, useEffect } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import {
  getStudent,
  getStudentLessons,
  getSkills,
  getLearningGoals,
} from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/sonner'
import { Download, ArrowLeft, Star } from 'lucide-react'
import jsPDF from 'jspdf'

export function PassportPage() {
  const { T, lang } = useTranslation()
  const { organization } = useAuth()
  const [studentId, setStudentId] = useState('')
  const [student, setStudent] = useState<any>(null)
  const [lessons, setLessons] = useState<any[]>([])
  const [skills, setSkills] = useState<any[]>([])
  const [goals, setGoals] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const orgId = organization?.id

  const load = async () => {
    if (!orgId || !studentId) return
    setLoading(true)
    const [s, l, k, g] = await Promise.all([
      getStudent(studentId),
      getStudentLessons(studentId),
      getSkills(orgId),
      getLearningGoals(studentId),
    ])
    setStudent(s)
    setLessons(l)
    setSkills(k)
    setGoals(g)
    setLoading(false)
  }

  useEffect(() => {
    if (studentId) load()
  }, [studentId, orgId])

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{T('passport')}</h1>
          <p className="text-muted-">{orgId ? `École : ${organization?.name}` : 'Aucune école'}</p>
        </div>
        <div className="flex gap-2">
          <Input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="ID élève" className="w-48" />
          <Button onClick={load}>Charger</Button>
        </div>
      </div>

      {!student ? (
        <Card>
          <CardContent className="text-center py-12 text-muted-foreground">
            Saisissez l'identifiant de l'élève pour consulter son passeport
            numérique.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <StatPassport title="Élève" value={`${student.first_name} ${student.last_name}`} />
            <StatPassport title="Permis" value={student.license_category ?? '—'} />
            <StatPassport title="Statut" value={student.status} />
            <StatPassport title="Leçons" value={lessons.length} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">{T('strengths')}</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {(skills as any[]).slice(0, 3).map((s) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <Star className="h-3 w-3 text-yellow-500" /> {s.name}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm font-medium">{T('improvements')}</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {(skills as any[]).slice(3).map((s) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <ArrowLeft className="h-3 w-3 text-orange-500" /> {s.name}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-sm font-medium">Historique des leçons</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left border-b border-border"><th className="pb-2 text-muted-foreground">Date</th><th className="pb-2 text-muted-foreground">Heure</th><th className="pb-2 text-muted-foreground">Statut</th></tr></thead>
                  <tbody>
                    {lessons.map((l) => (
                      <tr key={l.id} className="border-b border-border"><td className="py-2">{l.lesson_date}</td><td className="py-2">{l.start_time}</td><td className="py-2">{l.status}</td></tr>
                    ))}
                    {lessons.length === 0 && <tr><td colSpan={3} className="py-8 text-center text-muted-foreground">{T('noData')}</td></tr>}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm font-medium">{T('upcomingObjectives')}</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {goals.map((g) => (
                  <li key={g.id} className="flex items-center justify-between p-2 rounded border border-border">
                    <span>{g.title}</span>
                    <span className="text-xs text-muted-foreground">{g.target_date ?? '—'}</span>
                  </li>
                ))}
                {goals.length === 0 && <p className="text-xs text-muted-foreground">{T('noData')}</p>}
              </ul>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button onClick={() => printPDF(student, lessons, skills, goals, orgId, T)}><Download className="mr-2 h-4 w-4" /> PDF</Button>
            <Button onClick={() => window.print()}>Imprimer</Button>
          </div>
        </>
      )}
    </div>
  )
}

function StatPassport({ title, value }: { title: string; value: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{value}</CardTitle>
        <CardContent><p className="text-xs text-muted-foreground">{title}</p></CardContent>
      </CardHeader>
    </Card>
  )
}

function printPDF(student: any, lessons: any[], skills: any[], goals: any[], orgId: string, T: any) {
  const doc = new jsPDF()
  doc.setFontSize(20)
  doc.text(T('educationalReport'), 20, 20)
  doc.setFontSize(12)
  doc.text(`${T('studentReference')}: ${student?.first_name} ${student?.last_name}`, 20, 35)
  doc.text(`École: ${orgId}`, 20, 45)
  doc.text(T('notOfficial'), 20, 55)
  let y = 70
  doc.text('Compétences évaluées', 20, y)
  y += 10
  ;(skills as any[]).forEach((s) => {
    doc.text(`- ${s.name} (${s.category})`, 25, y)
    y += 7
  })
  doc.text(T('evaluationDates'), 20, y + 10)
  lessons.forEach((l) => {
    doc.text(`${l.lesson_date} - ${l.start_time} (${l.status})`, 25, y + 17)
    y += 7
  })
  doc.save(`passeport-${student?.first_name}-${student?.last_name}.pdf`)
}

