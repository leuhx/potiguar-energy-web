import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { usePotenciaPorTipo } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { corDoTipo, nomeDoTipo } from '../lib/cores'
import { formatarNumero, formatarPotencia } from '../lib/formato'

export default function PotenciaPage() {
  const { data, isPending, isError, error } = usePotenciaPorTipo()

  if (isPending) return <Carregando />
  if (isError) return <ErroApi erro={error} />

  const linhas = data.data
  const grafico = linhas.map((l) => ({
    tipo: nomeDoTipo(l.tipo_geracao),
    codigo: l.tipo_geracao,
    fiscalizada: l.potencia_fiscalizada_kw,
    outorgada: l.potencia_outorgada_kw,
  }))

  return (
    <section>
      <h1>Potência por tipo de geração</h1>
      <p className="nota">Fase: {data.meta.fase}. Potências somadas em kW.</p>

      <div className="grafico">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={grafico}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="tipo" />
            <YAxis tickFormatter={(v: number) => formatarPotencia(v)} width={80} />
            <Tooltip formatter={(v: unknown) => formatarPotencia(Number(v))} />
            <Legend />
            <Bar dataKey="fiscalizada" name="Fiscalizada" fill="#0e7490" />
            <Bar dataKey="outorgada" name="Outorgada" fill="#94a3b8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="tabela">
        <thead>
          <tr>
            <th>Tipo</th>
            <th className="num">Usinas</th>
            <th className="num">Outorgada</th>
            <th className="num">Fiscalizada</th>
            <th className="num">% da potência fiscalizada</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.tipo_geracao}>
              <td>
                <span className="ponto" style={{ background: corDoTipo(l.tipo_geracao) }} /> {nomeDoTipo(l.tipo_geracao)}
              </td>
              <td className="num">{formatarNumero(l.usinas)}</td>
              <td className="num">{formatarPotencia(l.potencia_outorgada_kw)}</td>
              <td className="num">{formatarPotencia(l.potencia_fiscalizada_kw)}</td>
              <td className="num">
                {l.percentual_da_potencia_fiscalizada === null ? '—' : `${formatarNumero(l.percentual_da_potencia_fiscalizada)}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
