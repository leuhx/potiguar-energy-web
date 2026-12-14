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
    <div className="layout">
      <header className="topo">
        <strong className="marca">Potiguar Energy</strong>
        <nav className="nav">
          {LINKS.map((l) => (
            <NavLink key={l.para} to={l.para} end={l.fim}>
              {l.texto}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">
        Dados abertos da ANEEL (SIGA){dataset ? `, gerados em ${formatarData(dataset)}` : ''}. Mapa ©{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          OpenStreetMap
        </a>
        .
      </footer>
    </div>
  )
}
