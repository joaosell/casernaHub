import { Button, Result } from 'antd'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { NotFoundPage } from './NotFoundPage'

export function ErrorPage() {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }

  return (
    <Result
      status="500"
      title="Algo deu errado"
      subTitle="Ocorreu um erro inesperado. Tente recarregar a página."
      extra={
        <Button type="primary" onClick={() => window.location.reload()}>
          Recarregar
        </Button>
      }
    />
  )
}
