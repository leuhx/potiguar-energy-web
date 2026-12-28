import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMetadados, useUsinas } from '../api/hooks'
import type { Ordenar } from '../api/types'
import { Carregando, ErroApi } from '../components/Estado'
import { nomeDoTipo } from '../lib/cores'
import { formatarData, formatarPotencia } from '../lib/formato'
import { useDebounce } from '../lib/useDebounce'

interface Filtros {
  q: string
  tipo: string
  fase: string
  ordenar: Ordenar
  direcao: 'asc' | 'desc'
  page: number
}

const INICIAL: Filtros = { q: '', tipo: '', fase: '', ordenar: 'nome', direcao: 'asc', page: 1 }

export default function UsinasPage() {
  const [filtros, setFiltros] = useState<Filtros>(INICIAL)
  const busca = useDebounce(filtros.q)

  const metadados = useMetadados()
  const usinas = useUsinas({
    q: busca.trim().length >= 2 ? busca.trim() : undefined,
    tipo: filtros.tipo || undefined,
    fase: filtros.fase || undefined,
    ordenar: filtros.ordenar,
    direcao: filtros.direcao,
    page: filtros.page,
  })

  // Qualquer mudança de filtro volta para a primeira página.
  const alterar = (parcial: Partial<Filtros>) => setFiltros((atual) => ({ ...atual, ...parcial, page: 1 }))

  const ordenarPor = (coluna: Ordenar) =>
    alterar({
      ordenar: coluna,
      direcao: filtros.ordenar === coluna && filtros.direcao === 'asc' ? 'desc' : 'asc',
    })

  const seta = (coluna: Ordenar) => (filtros.ordenar === coluna ? (filtros.direcao === 'asc' ? ' ▲' : ' ▼') : '')

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Usinas</h1>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-sm text-texto-suave">
          Buscar pelo nome
          <input
            className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 text-texto"
            value={filtros.q}
            onChange={(e) => alterar({ q: e.target.value })}
            placeholder="ex.: mangue seco"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-texto-suave">
          Tipo
          <select
            className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 text-texto"
            value={filtros.tipo}
            onChange={(e) => alterar({ tipo: e.target.value })}
          >
            <option value="">Todos</option>
            {metadados.data?.data.tipos_geracao.map((t) => (
              <option key={t} value={t}>
                {t} — {nomeDoTipo(t)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-texto-suave">
          Fase
          <select
            className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 text-texto"
            value={filtros.fase}
            onChange={(e) => alterar({ fase: e.target.value })}
          >
            <option value="">Todas</option>
            {metadados.data?.data.fases.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
      </div>

      {usinas.isError && <ErroApi erro={usinas.error} />}
      {usinas.isPending && <Carregando />}

      {usinas.data && (
        <>
          <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-borda bg-superficie">
            <thead>
              <tr>
                <th className="border-b border-borda px-3 py-2 text-left">
                  <button
                    className="border-0 bg-transparent p-0 font-semibold"
                    type="button"
                    onClick={() => ordenarPor('nome')}
                  >
                    Nome{seta('nome')}
                  </button>
                </th>
                <th className="border-b border-borda px-3 py-2 text-left">Tipo</th>
                <th className="border-b border-borda px-3 py-2 text-left">Fase</th>
                <th className="border-b border-borda px-3 py-2 text-left">Município</th>
                <th className="border-b border-borda px-3 py-2 text-right">
                  <button
                    className="border-0 bg-transparent p-0 font-semibold"
                    type="button"
                    onClick={() => ordenarPor('potencia_fiscalizada')}
                  >
                    Potência fiscalizada{seta('potencia_fiscalizada')}
                  </button>
                </th>
                <th className="border-b border-borda px-3 py-2 text-left">
                  <button
                    className="border-0 bg-transparent p-0 font-semibold"
                    type="button"
                    onClick={() => ordenarPor('entrada')}
                  >
                    Em operação desde{seta('entrada')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {usinas.data.data.map((u) => (
                <tr key={u.ceg}>
                  <td className="border-b border-borda px-3 py-2">
                    <Link to={`/usinas/${encodeURIComponent(u.ceg)}`}>{u.nome}</Link>
                    {(u.avisos?.length ?? 0) > 0 && (
                      <span
                        className="ml-2 rounded-full bg-aviso-fundo px-1.5 text-xs text-aviso-texto"
                        title="Há avisos de qualidade dos dados"
                      >
                        ⚠ dados
                      </span>
                    )}
                  </td>
                  <td className="border-b border-borda px-3 py-2">{u.tipo_geracao}</td>
                  <td className="border-b border-borda px-3 py-2">{u.fase ?? '—'}</td>
                  <td className="border-b border-borda px-3 py-2">
                    {u.municipios?.[0]?.nome ?? u.municipios_raw ?? '—'}
                  </td>
                  <td className="border-b border-borda px-3 py-2 text-right">
                    {formatarPotencia(u.potencia_fiscalizada_kw)}
                  </td>
                  <td className="border-b border-borda px-3 py-2">{formatarData(u.data_entrada_operacao)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <button
              className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={usinas.data.meta.current_page <= 1}
              onClick={() => setFiltros((f) => ({ ...f, page: f.page - 1 }))}
            >
              ← Anterior
            </button>
            <span>
              Página {usinas.data.meta.current_page} de {usinas.data.meta.last_page} · {usinas.data.meta.total} usinas
            </span>
            <button
              className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              disabled={usinas.data.meta.current_page >= usinas.data.meta.last_page}
              onClick={() => setFiltros((f) => ({ ...f, page: f.page + 1 }))}
            >
              Próxima →
            </button>
          </div>
        </>
      )}
    </section>
  )
}
