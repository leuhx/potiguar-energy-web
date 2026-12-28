import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { useGeojson, useMetadados } from '../api/hooks'
import { Carregando, ErroApi } from '../components/Estado'
import { corDoTipo, nomeDoTipo } from '../lib/cores'
import { formatarData, formatarPotencia } from '../lib/formato'

const CENTRO_RN: [number, number] = [-5.8, -36.5]

function raio(kw: number | null): number {
  if (kw === null) return 4
  return Math.max(4, Math.min(18, Math.sqrt(kw / 1000) * 1.6))
}

export default function MapaPage() {
  const [tipo, setTipo] = useState('')
  const [fase, setFase] = useState('')

  const metadados = useMetadados()
  const mapa = useGeojson({ tipo: tipo || undefined, fase: fase || undefined })

  const features = mapa.data?.features ?? []
  const tiposNoMapa = [...new Set(features.map((f) => f.properties.tipo_geracao))].sort()

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Usinas do Rio Grande do Norte</h1>

      <div className="mb-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-sm text-texto-suave">
          Tipo
          <select
            className="rounded-md border border-borda bg-superficie px-2.5 py-1.5 text-texto"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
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
            value={fase}
            onChange={(e) => setFase(e.target.value)}
          >
            <option value="">Todas</option>
            {metadados.data?.data.fases.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>

        <span className="ml-auto text-sm text-texto-suave">{mapa.data ? `${features.length} usinas no mapa` : ''}</span>
      </div>

      {mapa.isError && <ErroApi erro={mapa.error} />}
      {mapa.isPending && <Carregando />}

      <MapContainer
        center={CENTRO_RN}
        zoom={8}
        className="h-[520px] rounded-lg border border-borda"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {features.map((f) => {
          const [lon, lat] = f.geometry.coordinates
          const cor = corDoTipo(f.properties.tipo_geracao)

          return (
            <CircleMarker
              key={f.properties.ceg}
              center={[lat, lon]}
              radius={raio(f.properties.potencia_fiscalizada_kw ?? f.properties.potencia_outorgada_kw)}
              pathOptions={{ color: cor, fillColor: cor, fillOpacity: 0.6, weight: 1 }}
            >
              <Popup>
                <strong>{f.properties.nome}</strong>
                <br />
                {nomeDoTipo(f.properties.tipo_geracao)} · {f.properties.fase ?? '—'}
                <br />
                Potência: {formatarPotencia(f.properties.potencia_fiscalizada_kw ?? f.properties.potencia_outorgada_kw)}
                <br />
                Em operação desde: {formatarData(f.properties.data_entrada_operacao)}
                <br />
                <Link to={`/usinas/${encodeURIComponent(f.properties.ceg)}`}>Ver detalhes</Link>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>

      <ul className="mt-3 flex flex-wrap gap-4 p-0">
        {tiposNoMapa.map((t) => (
          <li key={t}>
            <span className="mr-1 inline-block size-3 rounded-full" style={{ background: corDoTipo(t) }} /> {nomeDoTipo(t)}
          </li>
        ))}
      </ul>
      <p className="text-sm text-texto-suave">O tamanho do círculo é proporcional à potência da usina.</p>
    </section>
  )
}
