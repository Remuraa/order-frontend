import { useState } from 'react'
import { createOrder } from './api.js'

const emptyItem = () => ({ productId: '', quantity: 1, unitPrice: '' })

const money = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function App() {
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([emptyItem()])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [created, setCreated] = useState(null)

  const total = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  )

  function updateItem(index, field, value) {
    setItems((current) => current.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  function removeItem(index) {
    setItems((current) => current.filter((_, i) => i !== index))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setCreated(null)
    try {
      const order = await createOrder({
        customerId: Number(customerId),
        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      })
      setCreated(order)
      setCustomerId('')
      setItems([emptyItem()])
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="container">
      <h1>Novo pedido</h1>

      <form onSubmit={handleSubmit}>
        <label className="field">
          Cliente (ID)
          <input
            type="number"
            min="1"
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
          />
        </label>

        <fieldset>
          <legend>Itens</legend>
          {items.map((item, index) => (
            <div className="item-row" key={index}>
              <label>
                Produto (ID)
                <input
                  type="number"
                  min="1"
                  required
                  value={item.productId}
                  onChange={(e) => updateItem(index, 'productId', e.target.value)}
                />
              </label>
              <label>
                Quantidade
                <input
                  type="number"
                  min="1"
                  required
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                />
              </label>
              <label>
                Preço unitário
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                />
              </label>
              <button
                type="button"
                className="secondary"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                aria-label="Remover item"
              >
                ✕
              </button>
            </div>
          ))}
          <button type="button" className="secondary" onClick={() => setItems([...items, emptyItem()])}>
            + Adicionar item
          </button>
        </fieldset>

        <div className="footer">
          <strong>Total: {money(total)}</strong>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Enviando…' : 'Criar pedido'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert error">
          <strong>{error.title}</strong>
          <p>{error.message}</p>
          {Object.keys(error.fieldErrors).length > 0 && (
            <ul>
              {Object.entries(error.fieldErrors).map(([field, message]) => (
                <li key={field}>
                  <code>{field}</code>: {message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {created && (
        <div className="alert success">
          <strong>Pedido #{created.id} criado</strong>
          <p>
            Status: {created.status} · Total: {money(created.totalAmount)}
          </p>
        </div>
      )}
    </main>
  )
}
