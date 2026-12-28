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
      <h1>Usinas</h1>

      <div className="filtros">
        <label>
          Buscar pelo nome
          <input value={filtros.q} onChange={(e) => alterar({ q: e.target.value })} placeholder="ex.: mangue seco" />
        </label>

        <label>
          Tipo
          <select value={filtros.tipo} onChange={(e) => alterar({ tipo: e.target.value })}>
            <option value="">Todos</option>
            {metadados.data?.data.tipos_geracao.map((t) => (
              <option key={t} value={t}>
                {t} — {nomeDoTipo(t)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Fase
          <select value={filtros.fase} onChange={(e) => alterar({ fase: e.target.value })}>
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
          <table className="tabela">
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => ordenarPor('nome')}>
                    Nome{seta('nome')}
                  </button>
                </th>
                <th>Tipo</th>
                <th>Fase</th>
                <th>Município</th>
                <th className="num">
                  <button type="button" onClick={() => ordenarPor('potencia_fiscalizada')}>
                    Potência fiscalizada{seta('potencia_fiscalizada')}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => ordenarPor('entrada')}>
                    Em operação desde{seta('entrada')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {usinas.data.data.map((u) => (
                <tr key={u.ceg}>
                  <td>
                    <Link to={`/usinas/${encodeURIComponent(u.ceg)}`}>{u.nome}</Link>
                    {(u.avisos?.length ?? 0) > 0 && (
                      <span className="badge" title="Há avisos de qualidade dos dados">
                        ⚠ dados
                      </span>
                    )}
                  </td>
                  <td>{u.tipo_geracao}</td>
                  <td>{u.fase ?? '—'}</td>
                  <td>{u.municipios?.[0]?.nome ?? u.municipios_raw ?? '—'}</td>
                  <td className="num">{formatarPotencia(u.potencia_fiscalizada_kw)}</td>
                  <td>{formatarData(u.data_entrada_operacao)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="paginacao">
            <button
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
