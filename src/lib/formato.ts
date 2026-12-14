const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

/** 110000 => "110 MW"; 1800 => "1,8 MW"; 500 => "500 kW". */
export function formatarPotencia(kw: number | null | undefined): string {
  if (kw === null || kw === undefined) return '—'
  return Math.abs(kw) >= 1000 ? `${numero.format(kw / 1000)} MW` : `${numero.format(kw)} kW`
}

export function formatarNumero(valor: number | null | undefined): string {
  return valor === null || valor === undefined ? '—' : numero.format(valor)
}

/** "2026-12-06" => "06/12/2026". */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return '—'
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}
