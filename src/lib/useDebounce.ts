import { useEffect, useState } from 'react'

export function useDebounce<T>(valor: T, ms = 300): T {
  const [atual, setAtual] = useState(valor)

  useEffect(() => {
    const temporizador = setTimeout(() => setAtual(valor), ms)
    return () => clearTimeout(temporizador)
  }, [valor, ms])

  return atual
}
