import { filtrarLocal, listarLocal, paraGeojson } from './local'
import type {
  EvolucaoLinha,
  EvolucaoMeta,
  Importacao,
  Metadados,
  Paginado,
  PotenciaPorTipo,
  Usina,
  UsinaFeatureCollection,
  UsinaMapa,
  UsinaParams,
} from './types'

// live: consulta a API Laravel | static: lê os JSON de public/data (demo sem servidor).
const MODO = import.meta.env.VITE_API_MODE === 'static' ? 'static' : 'live'
const API_URL = String(import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

export const modoEstatico = MODO === 'static'

export class ApiError extends Error {
  status: number

  constructor(status: number, mensagem: string) {
    super(mensagem)
    this.name = 'ApiError'
    this.status = status
  }
}

type Params = Record<string, string | number | boolean | null | undefined>

function query(params?: Params): string {
  if (!params) return ''

  const qs = new URLSearchParams()
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== '') qs.set(chave, String(valor))
  }

  const texto = qs.toString()
  return texto ? `?${texto}` : ''
}

async function pegar<T>(url: string): Promise<T> {
  const resposta = await fetch(url, { headers: { Accept: 'application/json' } })

  if (!resposta.ok) {
    throw new ApiError(
      resposta.status,
      resposta.status === 404 ? 'Registro não encontrado.' : `Falha ao consultar os dados (HTTP ${resposta.status}).`,
    )
  }

  return (await resposta.json()) as T
}

const viaApi = <T>(caminho: string, params?: Params) => pegar<T>(`${API_URL}/api/v1${caminho}${query(params)}`)
const viaSnapshot = <T>(arquivo: string) => pegar<T>(`${import.meta.env.BASE_URL}data/${arquivo}.json`)

let cacheUsinas: Promise<Usina[]> | null = null
function todasAsUsinas(): Promise<Usina[]> {
  cacheUsinas ??= viaSnapshot<{ data: Usina[] }>('usinas').then((r) => r.data)
  return cacheUsinas
}

export const api = {
  async listarUsinas(params: UsinaParams): Promise<Paginado<Usina>> {
    if (MODO === 'static') return listarLocal(await todasAsUsinas(), params)
    return viaApi<Paginado<Usina>>('/usinas', params)
  },

  async buscarUsina(ceg: string): Promise<{ data: Usina }> {
    if (MODO === 'static') {
      const usina = (await todasAsUsinas()).find((u) => u.ceg === ceg)
      if (!usina) throw new ApiError(404, 'Registro não encontrado.')
      return { data: usina }
    }
    return viaApi<{ data: Usina }>(`/usinas/${encodeURIComponent(ceg)}`)
  },

  async geojson(params: Pick<UsinaParams, 'tipo' | 'fase'>): Promise<UsinaFeatureCollection> {
    if (MODO === 'static') return paraGeojson(filtrarLocal(await todasAsUsinas(), params))
    const resposta = await viaApi<{ data: UsinaMapa[] }>('/indicadores/mapa', {
      tipo_geracao: params.tipo,
      fase: params.fase,
    })

    return {
      type: 'FeatureCollection',
      features: resposta.data.map((u) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [u.longitude, u.latitude] },
        properties: {
          ceg: u.ceg,
          nome: u.nome,
          tipo_geracao: u.tipo_geracao,
          fase: u.fase,
          data_entrada_operacao: null,
          potencia_outorgada_kw: u.potencia_outorgada_kw,
          potencia_fiscalizada_kw: u.potencia_fiscalizada_kw,
        },
      })),
    }
  },

  // No modo static as estatísticas vêm prontas do snapshot (sempre para a fase "Operação").
  potenciaPorTipo(): Promise<{ data: PotenciaPorTipo[]; meta: { fase: string } }> {
    return MODO === 'static' ? viaSnapshot('potencia-por-tipo') : viaApi('/estatisticas/potencia-por-tipo')
  },

  evolucaoAnual(): Promise<{ data: EvolucaoLinha[]; meta: EvolucaoMeta }> {
    return MODO === 'static' ? viaSnapshot('evolucao-anual') : viaApi('/estatisticas/evolucao-anual')
  },

  metadados(): Promise<{ data: Metadados }> {
    return MODO === 'static' ? viaSnapshot('metadados') : viaApi('/metadados')
  },

  ultimaImportacao(): Promise<{ data: Importacao }> {
    return MODO === 'static' ? viaSnapshot('importacao-ultima') : viaApi('/importacoes/ultima')
  },
}
