// Chama POST /api/v1/orders. Em caso de erro, lança um Error com os dados do
// ProblemDetail que o GlobalExceptionHandler devolve (title, detail, errors).
export async function createOrder(payload) {
  const response = await fetch('/api/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    // Sem corpo JSON e status 5xx: em dev, quase sempre é o proxy do Vite sem
    // conseguir alcançar o order-service (ECONNREFUSED na porta 8081).
    if (!body && response.status >= 500) {
      const error = new Error(
        'Não foi possível conectar ao order-service em localhost:8081. Verifique se ele está rodando (ou se o port-forward do Kubernetes está ativo).',
      )
      error.title = 'Serviço indisponível'
      error.fieldErrors = {}
      throw error
    }
    const error = new Error(body?.detail ?? `Erro ${response.status}`)
    error.title = body?.title ?? 'Falha ao criar pedido'
    error.fieldErrors = body?.errors ?? {}
    throw error
  }
  return body
}
