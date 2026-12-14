/** Códigos de aviso de qualidade gerados pela API => texto para o usuário. */
const TEXTOS: Record<string, string> = {
  data_entrada_operacao_invalida: 'A data de entrada em operação está ausente ou inválida na fonte.',
  garantia_fisica_maior_que_potencia_outorgada: 'A garantia física é maior que a potência outorgada (vale conferir na fonte).',
  potencia_fiscalizada_maior_que_outorgada: 'A potência fiscalizada é maior que a outorgada.',
  vigencia_invertida: 'O fim da vigência é anterior ao início.',
  coordenada_invalida: 'As coordenadas da fonte são inválidas e foram descartadas.',
  coordenada_fora_do_rn: 'As coordenadas ficam fora do Rio Grande do Norte.',
}

export function textoDoAviso(codigo: string): string {
  return TEXTOS[codigo] ?? codigo
}
