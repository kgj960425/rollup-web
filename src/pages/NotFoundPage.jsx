import { useNavigate } from 'react-router-dom'
import { Button, EmptyState } from '../components'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary">
      <EmptyState
        icon="🔍"
        size="lg"
        title="페이지를 찾을 수 없습니다"
        description="요청하신 주소가 잘못되었거나 삭제된 페이지입니다."
        action={<Button onClick={() => navigate('/')}>홈으로</Button>}
      />
    </div>
  )
}
