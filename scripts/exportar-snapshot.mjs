// Exporta as respostas da API para public/data, usadas pelo modo "static" (demo sem servidor).
// Uso: API_URL=http://localhost:8000 npm run snapshot
import { mkdir, writeFile } from 'node:fs/promises'

const API = (process.env.API_URL ?? 'http://localhost:8000').replace(/\/$/, '')
const BASE = `${API}/api/v1`
const SAIDA = new URL('../public/data/', import.meta.url)

async function pegar(caminho) {
  const resposta = await fetch(`${BASE}${caminho}`, { headers: { Accept: 'application/json' } })
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} em ${caminho}`)
  return resposta.json()
}

async function salvar(nome, dados) {
  await writeFile(new URL(`${nome}.json`, SAIDA), JSON.stringify(dados, null, 2) + '\n')
  console.log(`ok  ${nome}.json`)
}

await mkdir(SAIDA, { recursive: true })

const usinas = []
let pagina = 1
let ultima = 1
do {
  const resposta = await pegar(`/usinas?per_page=100&page=${pagina}`)
  usinas.push(...resposta.data)
  ultima = resposta.meta.last_page
  pagina += 1
} while (pagina <= ultima)

await salvar('usinas', { data: usinas })
await salvar('potencia-por-tipo', await pegar('/estatisticas/potencia-por-tipo'))
await salvar('evolucao-anual', await pegar('/estatisticas/evolucao-anual'))
await salvar('metadados', await pegar('/metadados'))
await salvar('importacao-ultima', await pegar('/importacoes/ultima'))

console.log(`Snapshot gerado a partir de ${API} (${usinas.length} usinas).`)
