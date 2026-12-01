import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTranslation } from '@/i18n/useTranslation'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Sonner, toast } from '@/components/ui/sonner'
import { Mail, Lock, AlertCircle, ArrowRight, LogIn as LoginIcon } from 'lucide-react'

export function LoginPage() {
  const { signIn, resetPassword, isAuthenticated } = useAuth()
  const { T } = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) navigate('/dashboard', { replace: true })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) {
      toast.error(error.message ?? T('error'))
      return
    }
    toast.success(T('success'))
  }

  const handleForgot = async () => {
    const { error } = await resetPassword(email)
    if (error) {
      toast.error(error.message ?? T('error'))
    } else {
      toast.success('Instructions de réinitialisation envoyées (si le compte existe).')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Sonner />
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-2xl font-bold">
            <LoginIcon className="mr-2 h-5 w-5" /> DRIVEPULSE
          </CardTitle>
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
            <div className="flex items-center justify-between space-y-2">
              <div className="space-y-2">
                <Label htmlFor="password">{T('password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full"
                />
              </div>
              <a href="#" onClick={(e) => { e.preventDefault(); handleForgot() }} className="text-sm text-muted-foreground hover:underline">
                {T('forgotPassword')}
              </a>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? T('loading') : T('login')}
            </Button>
          </form>
          <CardFooter className="flex flex-col space-y-2">
            <p className="text-xs text-center text-muted-foreground">
              {T('noData')}
            </p>
            <Link to="/reset-password" className="text-sm text-primary underline">
              {T('resetPassword')}
            </Link>
          </CardFooter>
        </CardContent>
        <CardDescription className="text-xs text-center text-muted-foreground">
          <AlertCircle className="mr-1 h-3 w-3" />{' '}
          Connexion via Supabase Auth. Configurez VITE_SUPABASE_URL et
          VITE_SUPABASE_ANON_KEY (voir README).
        </CardDescription>
      </Card>
    </div>
  )
}
