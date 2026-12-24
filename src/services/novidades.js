// Novidades do produto, lidas da API (docs/novidades.md).
const DEFAULT_API_URL = 'http://localhost:3001'
const LIMITE_MS = 15000

const apiUrl = () => (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '').replace(/\/v[12]$/, '') + '/v2'

// Uma página: { items: [{ data, versao, itens }], pagination: { page, hasMore } }. Falha vira exceção.
export async function carregarNovidades(page = 1) {
  const response = await fetch(`${apiUrl()}/novidades?page=${page}`, { signal: AbortSignal.timeout(LIMITE_MS) })
  if (!response.ok) throw new Error(`novidades: ${response.status}`)
  const { data } = await response.json()
  if (!Array.isArray(data?.items)) throw new Error('novidades: resposta fora do formato')
  return data
}
