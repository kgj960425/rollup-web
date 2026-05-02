import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button, Card, Divider, Input, toast } from '../components'
import { signIn } from '../core/auth/auth-actions'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setEmailError('')
    setPasswordError('')

    if (!email.trim()) {
      setEmailError('이메일을 입력해주세요')
      return
    }
    if (!email.includes('@')) {
      setEmailError('이메일 형식이 아닙니다')
      return
    }
    if (!password) {
      setPasswordError('비밀번호를 입력해주세요')
      return
    }

    setSubmitting(true)
    const result = await signIn({ email: email.trim(), password })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('로그인되었습니다')
    navigate(from, { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-bg-primary">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm"
      >
        <Card variant="elevated" padding="lg">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-1">Rollup</h1>
            <p className="text-text-secondary text-sm">로그인</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="이메일"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={setEmail}
              error={emailError}
              autoFocus
              autoComplete="email"
            />
            <Input
              label="비밀번호"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={setPassword}
              error={passwordError}
              autoComplete="current-password"
            />

            <Button type="submit" fullWidth loading={submitting}>
              로그인
            </Button>
          </form>

          <Divider label="또는" className="my-6" />

          <div className="text-center text-sm">
            <span className="text-text-secondary">계정이 없으신가요? </span>
            <Link
              to="/signup"
              className="text-accent hover:text-accent-hover font-medium"
            >
              회원가입
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
