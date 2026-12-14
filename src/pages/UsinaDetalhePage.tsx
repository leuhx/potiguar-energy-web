import { Link, useParams } from 'react-router-dom'
import { useUsina } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { nomeDoTipo } from '../lib/cores'
import { textoDoAviso } from '../lib/avisos'
import { formatarData, formatarPotencia } from '../lib/formato'

export default function UsinaDetalhePage() {
  const { ceg } = useParams<{ ceg: string }>()
  const { data, isPending, isError, error } = useUsina(ceg)

  if (isPending) return <Carregando />
  if (isError) return <ErroApi erro={error} />

  const u = data.data
  const municipios = u.municipios && u.municipios.length > 0 ? u.municipios.map((m) => m.nome).join(', ') : (u.municipios_raw ?? '—')

  const campos: [string, string][] = [
    ['CEG', u.ceg],
    ['Tipo', `${u.tipo_geracao} — ${nomeDoTipo(u.tipo_geracao)}`],
    ['Fase', u.fase ?? '—'],
    ['Município', municipios],
    ['Origem do combustível', u.origem_combustivel ?? '—'],
    ['Fonte', u.nome_fonte_combustivel ?? u.fonte_combustivel ?? '—'],
    ['Tipo de outorga', u.tipo_outorga ?? '—'],
    ['Em operação desde', formatarData(u.data_entrada_operacao)],
    ['Vigência', `${formatarData(u.vigencia.inicio)} a ${formatarData(u.vigencia.fim)}`],
    ['Potência outorgada', formatarPotencia(u.potencia_kw.outorgada)],
    ['Potência fiscalizada', formatarPotencia(u.potencia_kw.fiscalizada)],
    ['Garantia física', formatarPotencia(u.potencia_kw.garantia_fisica)],
    ['Participação', u.regime_participacao ?? '—'],
  ]

  return (
    <section>
      <p>
        <Link to="/usinas">← Voltar para a lista</Link>
      </p>
      <h1>{u.nome}</h1>

      {u.avisos.length > 0 && (
        <div className="aviso">
          <strong>Avisos de qualidade dos dados</strong>
          <ul>
            {u.avisos.map((a) => (
              <li key={a}>{textoDoAviso(a)}</li>
            ))}
          </ul>
        </div>
      )}

      <dl className="detalhes">
        {campos.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>

      {u.historico && u.historico.length > 0 && (
        <>
          <h2>Histórico entre importações</h2>
          <table className="tabela">
            <thead>
              <tr>
                <th>Dataset de</th>
                <th>Fase</th>
                <th className="num">Outorgada</th>
                <th className="num">Fiscalizada</th>
              </tr>
            </thead>
            <tbody>
              {u.historico.map((h) => (
                <tr key={`${h.data_geracao_dataset}-${h.fase}`}>
                  <td>{formatarData(h.data_geracao_dataset)}</td>
                  <td>{h.fase ?? '—'}</td>
                  <td className="num">{formatarPotencia(h.potencia_kw.outorgada)}</td>
                  <td className="num">{formatarPotencia(h.potencia_kw.fiscalizada)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
