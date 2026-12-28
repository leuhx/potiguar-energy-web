import { Link, useParams } from 'react-router-dom'
import { useUsina } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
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
    ['Vigência', `${formatarData(u.vigencia_inicio)} a ${formatarData(u.vigencia_fim)}`],
    ['Potência outorgada', formatarPotencia(u.potencia_outorgada_kw)],
    ['Potência fiscalizada', formatarPotencia(u.potencia_fiscalizada_kw)],
    ['Garantia física', formatarPotencia(u.garantia_fisica_kw)],
    ['Participação', u.regime_participacao ?? '—'],
  ]

  return (
    <section>
      <p>
        <Link className="text-destaque" to="/usinas">← Voltar para a lista</Link>
      </p>
      <h1 className="mb-4 text-2xl font-semibold">{u.nome}</h1>

      {(u.avisos?.length ?? 0) > 0 && (
        <div className="mb-4 rounded-lg bg-aviso-fundo px-4 py-3 text-aviso-texto">
          <strong>Avisos de qualidade dos dados</strong>
          <ul className="mt-2 pl-5">
            {u.avisos?.map((a) => (
              <li key={a}>{textoDoAviso(a)}</li>
            ))}
          </ul>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Dados da usina</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-6 gap-y-3">
            {campos.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt className="text-sm text-muted-foreground">{rotulo}</dt>
                <dd className="m-0">{valor}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

    </section>
  )
}
