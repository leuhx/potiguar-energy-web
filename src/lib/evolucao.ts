import type { EvolucaoLinha } from '../api/types'

export type LinhaGrafico = { ano: number } & Record<string, number>

/**
 * Transforma [{ano, tipo, acumulado}] em uma linha por ano com uma coluna por tipo,
 * repetindo o último acumulado nos anos em que o tipo não teve novas usinas.
 */
export function pivotEvolucao(linhas: EvolucaoLinha[]): { dados: LinhaGrafico[]; tipos: string[] } {
  const tipos = [...new Set(linhas.map((l) => l.tipo_geracao))].sort()
  const anos = [...new Set(linhas.map((l) => l.ano))].sort((a, b) => a - b)

  const ultimo: Record<string, number> = Object.fromEntries(tipos.map((t) => [t, 0]))

  const dados = anos.map((ano) => {
    for (const linha of linhas) {
      if (linha.ano === ano) ultimo[linha.tipo_geracao] = linha.potencia_acumulada_kw
    }
    return { ano, ...ultimo } as LinhaGrafico
  })

  return { dados, tipos }
}
