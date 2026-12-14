// Filtro, ordenação e paginação no navegador. Usado só no modo "static",
// em que não há servidor para aplicar os filtros.
import type { Ordenar, Paginado, Usina, UsinaFeature, UsinaFeatureCollection, UsinaParams } from './types'

export function filtrarLocal(usinas: Usina[], p: UsinaParams): Usina[] {
  const tipos = p.tipo ? p.tipo.split(',').map((t) => t.trim().toUpperCase()) : null
  const busca = p.q?.trim().toLowerCase() ?? ''

  return usinas.filter(
    (u) =>
      (tipos === null || tipos.includes(u.tipo_geracao.toUpperCase())) &&
      (!p.fase || u.fase === p.fase) &&
      (busca === '' || u.nome.toLowerCase().includes(busca)),
  )
}

function valorOrdenacao(u: Usina, ordenar: Ordenar): string | number | null {
  switch (ordenar) {
    case 'potencia_outorgada':
      return u.potencia_kw.outorgada
    case 'potencia_fiscalizada':
      return u.potencia_kw.fiscalizada
    case 'entrada':
      return u.data_entrada_operacao
    default:
      return u.nome.toLowerCase()
  }
}

function comparar(a: string | number, b: string | number): number {
  return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))
}

export function listarLocal(todas: Usina[], p: UsinaParams): Paginado<Usina> {
  const ordenar = p.ordenar ?? 'nome'
  const sentido = p.direcao === 'desc' ? -1 : 1
  const porPagina = p.per_page ?? 20
  const pagina = Math.max(1, p.page ?? 1)

  const filtradas = filtrarLocal(todas, p).sort((a, b) => {
    const va = valorOrdenacao(a, ordenar)
    const vb = valorOrdenacao(b, ordenar)

    if (va === null && vb === null) return a.ceg.localeCompare(b.ceg)
    if (va === null) return 1 // valores nulos sempre no fim
    if (vb === null) return -1

    const resultado = comparar(va, vb) * sentido
    return resultado !== 0 ? resultado : a.ceg.localeCompare(b.ceg)
  })

  const total = filtradas.length
  const inicio = (pagina - 1) * porPagina

  return {
    data: filtradas.slice(inicio, inicio + porPagina),
    meta: {
      current_page: pagina,
      last_page: Math.max(1, Math.ceil(total / porPagina)),
      per_page: porPagina,
      total,
    },
  }
}

export function paraGeojson(usinas: Usina[]): UsinaFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: usinas.flatMap((u): UsinaFeature[] => {
      const { latitude, longitude } = u.localizacao
      if (latitude === null || longitude === null) return []

      return [
        {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [longitude, latitude] },
          properties: {
            ceg: u.ceg,
            nome: u.nome,
            tipo_geracao: u.tipo_geracao,
            fase: u.fase,
            data_entrada_operacao: u.data_entrada_operacao,
            potencia_outorgada_kw: u.potencia_kw.outorgada,
            potencia_fiscalizada_kw: u.potencia_kw.fiscalizada,
          },
        },
      ]
    }),
  }
}
