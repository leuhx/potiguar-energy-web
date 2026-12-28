import { describe, expect, it } from 'vitest'
import { filtrarLocal, listarLocal, paraGeojson } from './local'
import type { Usina } from './types'

function usina(p: Partial<Usina> & Pick<Usina, 'ceg' | 'nome' | 'tipo_geracao'>): Usina {
  return {
    id: 1,
    nucleo_ceg: null,
    uf: 'RN',
    fase: 'Operação',
    origem_combustivel: null,
    fonte_combustivel: null,
    nome_fonte_combustivel: null,
    tipo_outorga: null,
    geracao_qualificada: null,
    regime_participacao: null,
    sub_bacia: null,
    data_entrada_operacao: null,
    vigencia_inicio: null,
    vigencia_fim: null,
    potencia_outorgada_kw: null,
    potencia_fiscalizada_kw: null,
    garantia_fisica_kw: null,
    latitude: null,
    longitude: null,
    municipios_raw: null,
    avisos: [],
    created_at: null,
    updated_at: null,
    ...p,
  }
}

const AMOSTRA: Usina[] = [
  usina({ ceg: 'A', nome: 'Alegria II', tipo_geracao: 'EOL', potencia_outorgada_kw: 100650, potencia_fiscalizada_kw: 100650 }),
  usina({ ceg: 'B', nome: 'Macau', tipo_geracao: 'EOL', potencia_outorgada_kw: 1800, potencia_fiscalizada_kw: 1800 }),
  usina({ ceg: 'C', nome: 'Vale do Açú', tipo_geracao: 'UTE', potencia_outorgada_kw: 110000, potencia_fiscalizada_kw: null }),
  usina({ ceg: 'D', nome: 'Futura', tipo_geracao: 'UFV', fase: 'Construção' }),
]

describe('filtrarLocal', () => {
  it('filtra por tipo (sem diferenciar maiúsculas), fase e trecho do nome', () => {
    expect(filtrarLocal(AMOSTRA, { tipo: 'eol' }).map((u) => u.ceg)).toEqual(['A', 'B'])
    expect(filtrarLocal(AMOSTRA, { fase: 'Construção' }).map((u) => u.ceg)).toEqual(['D'])
    expect(filtrarLocal(AMOSTRA, { q: 'mac' }).map((u) => u.ceg)).toEqual(['B'])
  })
})

describe('listarLocal', () => {
  it('ordena por potência fiscalizada e deixa os nulos no fim', () => {
    const r = listarLocal(AMOSTRA, { ordenar: 'potencia_fiscalizada', direcao: 'desc' })
    expect(r.data.map((u) => u.ceg)).toEqual(['A', 'B', 'C', 'D'])
  })

  it('pagina e informa o total', () => {
    const r = listarLocal(AMOSTRA, { per_page: 3, page: 2 })
    expect(r.data).toHaveLength(1)
    expect(r.meta).toEqual({ current_page: 2, last_page: 2, per_page: 3, total: 4 })
  })
})

describe('paraGeojson', () => {
  it('usa [longitude, latitude] e ignora usinas sem coordenadas', () => {
    const comCoordenada = usina({
      ceg: 'E',
      nome: 'Com ponto',
      tipo_geracao: 'EOL',
      latitude: -5.1,
      longitude: -36.3,
    })

    const geo = paraGeojson([...AMOSTRA, comCoordenada])

    expect(geo.features).toHaveLength(1)
    expect(geo.features[0].geometry.coordinates).toEqual([-36.3, -5.1])
  })
})
