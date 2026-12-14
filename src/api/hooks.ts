import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from './client'
import type { UsinaParams } from './types'

export function useUsinas(params: UsinaParams) {
  return useQuery({
    queryKey: ['usinas', params],
    queryFn: () => api.listarUsinas(params),
    placeholderData: keepPreviousData,
  })
}

export function useUsina(ceg: string | undefined) {
  return useQuery({
    queryKey: ['usina', ceg],
    queryFn: () => api.buscarUsina(ceg ?? ''),
    enabled: Boolean(ceg),
  })
}

export function useGeojson(params: Pick<UsinaParams, 'tipo' | 'fase'>) {
  return useQuery({
    queryKey: ['geojson', params],
    queryFn: () => api.geojson(params),
    placeholderData: keepPreviousData,
  })
}

export function usePotenciaPorTipo() {
  return useQuery({ queryKey: ['potencia-por-tipo'], queryFn: () => api.potenciaPorTipo() })
}

export function useEvolucaoAnual() {
  return useQuery({ queryKey: ['evolucao-anual'], queryFn: () => api.evolucaoAnual() })
}

export function useMetadados() {
  return useQuery({ queryKey: ['metadados'], queryFn: () => api.metadados() })
}

export function useUltimaImportacao() {
  return useQuery({ queryKey: ['ultima-importacao'], queryFn: () => api.ultimaImportacao() })
}
