import { ApiError } from '../api/client'

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return <p className="estado">{texto}</p>
}

export function ErroApi({ erro }: { erro: unknown }) {
  const mensagem =
    erro instanceof ApiError
      ? erro.message
      : 'Não foi possível carregar os dados. Verifique se a API está no ar e se o CORS está liberado.'

  return (
    <p className="estado estado-erro" role="alert">
      {mensagem}
    </p>
  )
}
