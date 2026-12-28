import { ApiError } from '../api/client'

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return <p className="p-4 text-texto-suave">{texto}</p>
}

export function ErroApi({ erro }: { erro: unknown }) {
  const mensagem =
    erro instanceof ApiError
      ? erro.message
      : 'Não foi possível carregar os dados. Verifique se a API está no ar e se o CORS está liberado.'

  return (
    <p className="p-4 bg-aviso-fundo text-aviso-texto" role="alert">
      {mensagem}
    </p>
  )
}
