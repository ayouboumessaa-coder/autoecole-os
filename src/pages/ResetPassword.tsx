import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTranslation } from '@/i18n/useTranslation'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Mail, ArrowLeft, Lock } from 'lucide-react'
import { toast } from '@/components/ui/sonner'

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const { T } = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)
    if (error) {
      toast.error(error.message ?? T('error'))
    } else {
      toast.success('Lien de réinitialisation envoyé (si le compte existe).')
      navigate('/login')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> {T('resetPassword')}
          </CardTitle>
          <CardDescription>
            Saisissez votre e-mail pour recevoir le lien de réinitialisation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{T('email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder="exemple@ecole.ma"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? T('loading') : T('save')}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <Link to="/login" className="text-sm text-primary underline w-full text-center">
            ← {T('login')}
          </Link>
        </CardFooter>
        <CardDescription className="text-xs text-center text-muted-foreground">
          <Lock className="mr-1 h-3 w-3" />{' '}
          Mot de passe oublié géré par Supabase Auth (voir README).
        </CardDescription>
      </Card>
    </div>
  )
}
