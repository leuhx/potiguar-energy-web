const CORES: Record<string, string> = {
  EOL: '#0e7490', // eólica
  UFV: '#d97706', // solar fotovoltaica
  UTE: '#7c3aed', // termelétrica
  UHE: '#2563eb',
  PCH: '#0891b2',
  CGH: '#06b6d4',
}

export function corDoTipo(tipo: string): string {
  return CORES[tipo] ?? '#64748b'
}

export const NOMES_DOS_TIPOS: Record<string, string> = {
  EOL: 'Eólica',
  UFV: 'Solar fotovoltaica',
  UTE: 'Termelétrica',
  UHE: 'Hidrelétrica',
  PCH: 'Pequena central hidrelétrica',
  CGH: 'Central geradora hidrelétrica',
}

export function nomeDoTipo(tipo: string): string {
  return NOMES_DOS_TIPOS[tipo] ?? tipo
}
