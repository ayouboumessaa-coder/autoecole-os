import { useTranslation } from '@/i18n/useTranslation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function DashboardPage() {
  const { T } = useTranslation()
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{T('dashboard')}</h1>
          <p className="text-muted-">{T('todayLessons')}</p>
        </div>
        <Badge variant="secondary">MVP</Badge>
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Leçons du jour</CardTitle>
            <CardContent>
              <p className="text-2xl font-bold">—</p>
              <p className="text-xs text-muted-foreground">Aucune donnée</p>
            </CardContent>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Élèves actifs</CardTitle>
            <CardContent>
              <p className="text-2xl font-bold">—</p>
            </CardContent>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Évaluations en attente</CardTitle>
            <CardContent>
              <p className="text-2xl font-bold">—</p>
            </CardContent>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Compétences faibles</CardTitle>
            <CardContent>
              <p className="text-2xl font-bold">—</p>
            </CardContent>
          </CardHeader>
        </Card>
      </div>
      <div className="text-muted-foreground text-sm">
        {T('noData')} — Connectez l'application à Supabase pour afficher les
        indicateurs (voir README).
      </div>
    </div>
  )
}
