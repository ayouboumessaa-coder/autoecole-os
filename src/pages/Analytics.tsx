import { useState, useEffect } from 'react'
import { useTranslation } from '@/i18n/useTranslation'
import { useAuth } from '@/contexts/AuthContext'
import {
  getStudents, getSkills, getLessons, getLessonSkills,
} from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { toast } from '@/components/ui/sonner'

export function AnalyticsPage() {
  const { T } = useTranslation()
  const { organization } = useAuth()
  const [students, setStudents] = useState<any[]>([])
  const [skills, setSkills] = useState<any[]>([])
  const [lessons, setLessons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const orgId = organization?.id

  const load = async () => {
    if (!orgId) return
    setLoading(true)
    const [s, k, l] = await Promise.all([getStudents(orgId), getSkills(orgId), getLessons(orgId)])
    setStudents(s)
    setSkills(k)
    setLessons(l)
    setLoading(false)
  }

  useEffect(() => { load() }, [orgId])

  if (loading) return <div className="flex h-full items-center justify-center">{T('loading')}</div>

  const skillMap: Record<string, { name: string; scores: number[] }> = {}
  skills.forEach((s) => { skillMap[s.id] = { name: s.name, scores: [] } })
  lessons.forEach((lesson) => {
    const ls = lesson.skills || []
    ls.forEach((x: any) => {
      if (skillMap[x.skill_id]) skillMap[x.skill_id].scores.push(x.score)
    })
  })

  const avgData = Object.values(skillMap)
    .filter((s) => s.scores.length > 0)
    .map((s) => ({
      name: s.name,
      avg: Math.round((s.scores.reduce((a: number, b: number) => a + b, 0) / s.scores.length) * 10) / 10,
      count: s.scores.length,
    }))

  const totalAssessments = avgData.reduce((a: number, b: any) => a + b.count, 0)
  const overallAvg = avgData.length
    ? Math.round((avgData.reduce((a: number, b: any) => a + b.avg, 0) / avgData.length) * 10) / 10
    : 0
  const repeated = avgData.filter((d: any) => d.avg < 3).sort((a: any, b: any) => a.avg - b.avg)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{T('analytics')}</h1>
          <p className="text-muted-">{orgId ? `École : ${organization?.name}` : 'Aucune école'}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatA title="Élèves" value={students.length} />
        <StatA title="Leçons" value={lessons.length} />
        <StatA title="Évaluations" value={totalAssessments} />
        <StatA title="Moyenne globale" value={overallAvg} />
      </div>

      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-7 lg:col-span-8">
          <Card>
            <CardHeader><CardTitle className="text-sm font-medium">Moyenne par compétence</CardTitle></CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={avgData}>
                    <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="avg" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Échelle 1 à 5. Compétences sans évaluation exclues.
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-5 lg:col-span-4">
          <Card>
            <CardHeader><CardTitle className="text-sm font-medium">{T('weakSkills')}</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {repeated.map((d: any) => (
                  <li key={d.name} className="flex items-center justify-between p-2 rounded border border-border">
                    <span>{d.name}</span>
                    <span className="text-sm font-medium text-red-700">{d.avg} / 5 ({d.count})</span>
                  </li>
                ))}
                {repeated.length === 0 && <p className="text-xs text-muted-foreground">{T('noData')}</p>}
              </ul>
              <p className="text-xs text-muted-foreground mt-2">
                Moyenne inférieure à 3 sur les leçons enregistrées.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Données calculées localement depuis les évaluations enregistrées. Les
        absences d'évaluation ne comptent pas comme des zéros.
      </div>
    </div>
  )
}

function StatA({ title, value }: { title: string; value: number | string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{value}</CardTitle>
        <CardContent><p className="text-xs text-muted-foreground">{title}</p></CardContent>
      </CardHeader>
    </Card>
  )
}

