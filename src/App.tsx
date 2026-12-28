import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import EvolucaoPage from './pages/EvolucaoPage'
import MapaPage from './pages/MapaPage'
import PotenciaPage from './pages/PotenciaPage'
import UsinaDetalhePage from './pages/UsinaDetalhePage'
import UsinasPage from './pages/UsinasPage'

function NaoEncontrada() {
  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Página não encontrada</h1>
      <p>
        <Link to="/">Voltar para o mapa</Link>
      </p>
    </section>
  )
}

// HashRouter: as rotas funcionam em hospedagem estática (GitHub Pages) sem configurar redirecionamentos.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<MapaPage />} />
          <Route path="potencia" element={<PotenciaPage />} />
          <Route path="evolucao" element={<EvolucaoPage />} />
          <Route path="usinas" element={<UsinasPage />} />
          <Route path="usinas/:ceg" element={<UsinaDetalhePage />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
