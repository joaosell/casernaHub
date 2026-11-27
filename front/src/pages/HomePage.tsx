import { Empty, Typography } from 'antd'

export function HomePage() {
  return (
    <>
      <Typography.Title level={2}>Feed</Typography.Title>
      <Empty description="Os tópicos da comunidade vão aparecer aqui." />
    </>
  )
}
