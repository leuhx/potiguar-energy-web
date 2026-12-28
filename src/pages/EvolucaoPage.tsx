import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEvolucaoAnual } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { Card, CardContent } from '../components/ui/card'
import { corDoTipo, nomeDoTipo } from '../lib/cores'
import { formatarPotencia } from '../lib/formato'
import { pivotEvolucao } from '../lib/evolucao'

export default function EvolucaoPage() {
  const { data, isPending, isError, error } = useEvolucaoAnual()

  if (isPending) return <Carregando />
  if (isError) return <ErroApi erro={error} />

  const { dados, tipos } = pivotEvolucao(data.data)

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Evolução da potência instalada</h1>
      <p className="text-sm text-texto-suave">
        Potência fiscalizada acumulada por ano de entrada em operação (fase: {data.meta.fase}).
      </p>

      <Card className="my-4">
        <CardContent className="h-[340px] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dados}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="ano" />
              <YAxis tickFormatter={(v: number) => formatarPotencia(v)} width={80} />
              <Tooltip formatter={(v: unknown) => formatarPotencia(Number(v))} />
              <Legend />
              {tipos.map((t) => (
                <Line key={t} type="stepAfter" dataKey={t} name={nomeDoTipo(t)} stroke={corDoTipo(t)} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <p className="text-sm text-texto-suave">
        {data.meta.usinas_sem_data_de_entrada} usina(s) ficam fora do gráfico por não terem data de entrada válida na fonte.{' '}
        {data.meta.observacao}
      </p>
    </section>
  )
}
