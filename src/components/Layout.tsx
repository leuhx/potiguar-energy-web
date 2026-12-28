import { NavLink, Outlet } from 'react-router-dom'
import { useUltimaImportacao } from '../api/hooks'
import { formatarData } from '../lib/formato'

const LINKS = [
  { para: '/', texto: 'Mapa', fim: true },
  { para: '/potencia', texto: 'Potência por tipo', fim: false },
  { para: '/evolucao', texto: 'Evolução anual', fim: false },
  { para: '/usinas', texto: 'Usinas', fim: false },
]

export function Layout() {
  const importacao = useUltimaImportacao()
  const dataset = importacao.data?.data.data_geracao_dataset

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-6 border-b border-borda bg-superficie px-6 py-3">
        <strong className="text-lg">Potiguar Energy</strong>
        <nav className="flex flex-wrap gap-4">
          {LINKS.map((l) => (
            <NavLink
              key={l.para}
              to={l.para}
              end={l.fim}
              className={({ isActive }) =>
                `pb-0.5 no-underline ${
                  isActive ? 'border-b-2 border-destaque text-destaque' : 'text-texto-suave'
                }`
              }
            >
              {l.texto}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 p-6">
        <Outlet />
      </main>

      <footer className="border-t border-borda px-6 py-4 text-sm text-texto-suave">
        Dados abertos da ANEEL (SIGA){dataset ? `, gerados em ${formatarData(dataset)}` : ''}. Mapa ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
        .
      </footer>
    </div>
  )
}
