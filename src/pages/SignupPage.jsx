import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button, Card, Checkbox, Input, toast } from '../components'
import { signUp } from '../core/auth/auth-actions'
import { useAuth } from '../core/auth/useAuth'
import { isNicknameTaken, validateNickname } from '../lib/profile'

export default function SignupPage() {
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [nickname, setNickname] = useState('')
  const [agree, setAgree] = useState(false)

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // 닉네임 blur 시 중복 체크
  const handleNicknameBlur = async () => {
    const v = validateNickname(nickname)
    if (!v.ok) {
      setErrors((p) => ({ ...p, nickname: v.error }))
      return
    }
    setErrors((p) => ({ ...p, nickname: '' }))

    const taken = await isNicknameTaken(v.value)
    if (taken) {
      setErrors((p) => ({ ...p, nickname: '이미 사용 중인 닉네임입니다' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const newErrors = {}

    if (!email.trim() || !email.includes('@')) {
      newErrors.email = '이메일 형식이 아닙니다'
    }
    if (!password || password.length < 6) {
      newErrors.password = '비밀번호는 6자 이상이어야 합니다'
    }
    if (password !== passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다'
    }
    const nick = validateNickname(nickname)
    if (!nick.ok) {
      newErrors.nickname = nick.error
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    if (!agree) {
      toast.warning('이용약관에 동의해주세요')
      return
    }

    setErrors({})
    setSubmitting(true)

    // 가입 직전 닉네임 중복 재확인 (race 대비)
    const taken = await isNicknameTaken(nick.value)
    if (taken) {
      setSubmitting(false)
      setErrors({ nickname: '이미 사용 중인 닉네임입니다' })
      return
    }

    const result = await signUp({
      email: email.trim(),
      password,
      nickname: nick.value,
    })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    // 가입 직후 AuthProvider가 미리 SIGNED_IN 이벤트로 profile 조회를 시도했지만
    // 그 시점엔 INSERT 전이었음. 따라서 명시적으로 다시 조회.
    await refreshProfile()

    toast.success('환영합니다!')
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-bg-primary">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <Card variant="elevated" padding="lg">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-1">Rollup</h1>
            <p className="text-text-secondary text-sm">회원가입</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="이메일"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={setEmail}
              error={errors.email}
              helperText="로그인 시 사용"
              autoFocus
              autoComplete="email"
            />
            <Input
              label="비밀번호"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={setPassword}
              error={errors.password}
              helperText="6자 이상"
              autoComplete="new-password"
            />
            <Input
              label="비밀번호 확인"
              type="password"
              placeholder="••••••••"
              value={passwordConfirm}
              onChange={setPasswordConfirm}
              error={errors.passwordConfirm}
              autoComplete="new-password"
            />
            <Input
              label="닉네임"
              placeholder="2~20자"
              value={nickname}
              onChange={setNickname}
              onBlur={handleNicknameBlur}
              error={errors.nickname}
              helperText="다른 사용자에게 표시됩니다"
            />

            <Checkbox
              checked={agree}
              onChange={setAgree}
              label="이용약관에 동의합니다"
            />

            <Button
              type="submit"
              fullWidth
              loading={submitting}
              disabled={!agree}
            >
              가입하기
            </Button>
          </form>

          <div className="text-center text-sm mt-6">
            <span className="text-text-secondary">이미 계정이 있나요? </span>
            <Link
              to="/login"
              className="text-accent hover:text-accent-hover font-medium"
            >
              로그인
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}
