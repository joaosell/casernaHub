import { Button, Result } from 'antd'
import { useNavigate } from 'react-router'
import { paths } from '../routes/paths'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Result
      status="404"
      title="Página não encontrada"
      subTitle="O endereço que você tentou acessar não existe."
      extra={
        <Button type="primary" onClick={() => navigate(paths.home)}>
          Voltar ao início
        </Button>
      }
    />
  )
}
