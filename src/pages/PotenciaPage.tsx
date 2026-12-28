import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { usePotenciaPorTipo } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { Card, CardContent } from '../components/ui/card'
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
      <h1 className="mb-4 text-2xl font-semibold">Potência por tipo de geração</h1>
      <p className="text-sm text-texto-suave">Fase: {data.meta.fase}. Potências somadas em kW.</p>

      <Card className="my-4">
        <CardContent className="h-[340px] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={grafico}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="tipo" />
              <YAxis tickFormatter={(v: number) => formatarPotencia(v)} width={80} />
              <Tooltip formatter={(v: unknown) => formatarPotencia(Number(v))} />
              <Legend />
              <Bar dataKey="fiscalizada" name="Fiscalizada" fill="var(--chart-1)" />
              <Bar dataKey="outorgada" name="Outorgada" fill="var(--chart-2)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-borda bg-superficie">
        <thead>
          <tr>
            <th className="border-b border-borda px-3 py-2 text-left">Tipo</th>
            <th className="border-b border-borda px-3 py-2 text-right">Usinas</th>
            <th className="border-b border-borda px-3 py-2 text-right">Outorgada</th>
            <th className="border-b border-borda px-3 py-2 text-right">Fiscalizada</th>
            <th className="border-b border-borda px-3 py-2 text-right">% da potência fiscalizada</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.tipo_geracao}>
              <td className="border-b border-borda px-3 py-2">
                <span
                  className="mr-1 inline-block size-3 rounded-full"
                  style={{ background: corDoTipo(l.tipo_geracao) }}
                />{' '}
                {nomeDoTipo(l.tipo_geracao)}
              </td>
              <td className="border-b border-borda px-3 py-2 text-right">{formatarNumero(l.usinas)}</td>
              <td className="border-b border-borda px-3 py-2 text-right">{formatarPotencia(l.potencia_outorgada_kw)}</td>
              <td className="border-b border-borda px-3 py-2 text-right">{formatarPotencia(l.potencia_fiscalizada_kw)}</td>
              <td className="border-b border-borda px-3 py-2 text-right">
                {l.percentual_da_potencia_fiscalizada === null ? '—' : `${formatarNumero(l.percentual_da_potencia_fiscalizada)}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  )
}
