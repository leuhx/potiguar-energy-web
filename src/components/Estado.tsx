import { ApiError } from '../api/client'
import { Alert, AlertDescription, AlertTitle } from './ui/alert'
import { Skeleton } from './ui/skeleton'

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <div className="space-y-2 p-4" aria-live="polite">
      <Skeleton className="h-4 w-40" />
      <span className="sr-only">{texto}</span>
    </div>
  )
}

export function ErroApi({ erro }: { erro: unknown }) {
  const mensagem =
    erro instanceof ApiError
      ? erro.message
      : 'Não foi possível carregar os dados. Verifique se a API está no ar e se o CORS está liberado.'

  return (
    <Alert variant="destructive" className="mb-4">
      <AlertTitle>Não foi possível carregar os dados</AlertTitle>
      <AlertDescription>{mensagem}</AlertDescription>
    </Alert>
  )
}
