// Tipos escritos à mão a partir dos Resources da API Laravel. Se você alterar a API, ajuste aqui.

export interface Municipio {
  codigo_ibge: string
  nome: string
  uf: string
}

export interface Usina {
  id: number
  ceg: string
  nucleo_ceg: string | null
  nome: string
  uf: string
  tipo_geracao: string
  fase: string | null
  origem_combustivel: string | null
  fonte_combustivel: string | null
  nome_fonte_combustivel: string | null
  tipo_outorga: string | null
  geracao_qualificada: boolean | null
  regime_participacao: string | null
  sub_bacia: string | null
  data_entrada_operacao: string | null
  vigencia_inicio: string | null
  vigencia_fim: string | null
  potencia_outorgada_kw: number | null
  potencia_fiscalizada_kw: number | null
  garantia_fisica_kw: number | null
  latitude: number | null
  longitude: number | null
  municipios?: Municipio[]
  municipios_raw: string | null
  avisos: string[] | null
  created_at: string | null
  updated_at: string | null
}

export interface Paginado<T> {
  data: T[]
  meta: { current_page: number; last_page: number; per_page: number; total: number }
}

export interface PotenciaPorTipo {
  tipo_geracao: string
  usinas: number
  potencia_outorgada_kw: number
  potencia_fiscalizada_kw: number
  percentual_da_potencia_fiscalizada: number | null
}

export interface EvolucaoLinha {
  ano: number
  tipo_geracao: string
  usinas: number
  potencia_kw: number
  potencia_acumulada_kw: number
}

export interface EvolucaoMeta {
  fase: string
  criterio: string
  usinas_sem_data_de_entrada: number
  observacao: string
}

export interface Metadados {
  total_usinas: number
  tipos_geracao: string[]
  fases: string[]
  tipos_outorga: string[]
  origens_combustivel: string[]
}

export interface Importacao {
  id: number
  fonte: string
  status: string
  data_geracao_dataset: string | null
  iniciada_em: string | null
  finalizada_em: string | null
  totais: { lidos: number; criados: number; atualizados: number; ignorados: number }
}

export interface UsinaFeature {
  type: 'Feature'
  geometry: { type: 'Point'; coordinates: [number, number] } // [longitude, latitude]
  properties: {
    ceg: string
    nome: string
    tipo_geracao: string
    fase: string | null
    data_entrada_operacao: string | null
    potencia_outorgada_kw: number | null
    potencia_fiscalizada_kw: number | null
  }
}

export interface UsinaFeatureCollection {
  type: 'FeatureCollection'
  features: UsinaFeature[]
}

export interface UsinaMapa {
  ceg: string
  nome: string
  uf: string
  tipo_geracao: string
  fase: string | null
  potencia_outorgada_kw: number | null
  potencia_fiscalizada_kw: number | null
  garantia_fisica_kw: number | null
  latitude: number
  longitude: number
}

export type Ordenar = 'nome' | 'potencia_outorgada' | 'potencia_fiscalizada' | 'entrada'

export type UsinaParams = {
  tipo?: string
  fase?: string
  q?: string
  ordenar?: Ordenar
  direcao?: 'asc' | 'desc'
  page?: number
  per_page?: number
}
