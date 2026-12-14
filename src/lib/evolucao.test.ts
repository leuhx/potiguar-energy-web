import { describe, expect, it } from 'vitest'
import { pivotEvolucao } from './evolucao'

describe('pivotEvolucao', () => {
  it('cria uma linha por ano e repete o acumulado nos anos sem novas usinas', () => {
    const { dados, tipos } = pivotEvolucao([
      { ano: 2008, tipo_geracao: 'UTE', usinas: 1, potencia_kw: 110000, potencia_acumulada_kw: 110000 },
      { ano: 2011, tipo_geracao: 'EOL', usinas: 1, potencia_kw: 100650, potencia_acumulada_kw: 100650 },
    ])

    expect(tipos).toEqual(['EOL', 'UTE'])
    expect(dados).toEqual([
      { ano: 2008, EOL: 0, UTE: 110000 },
      { ano: 2011, EOL: 100650, UTE: 110000 },
    ])
  })

  it('retorna listas vazias sem dados', () => {
    expect(pivotEvolucao([])).toEqual({ dados: [], tipos: [] })
  })
})
