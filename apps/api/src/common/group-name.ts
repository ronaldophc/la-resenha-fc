/**
 * Normalização do nome do grupo da fase de grupos.
 *
 * O grupo é digitado em campos de texto livre em três telas diferentes
 * (inscrição do time, partida no detalhe do campeonato e partida no /admin/partidas).
 * Sem normalização, "B" numa tela e "Grupo B" na outra viram valores distintos —
 * e a classificação do grupo é calculada cruzando os dois, então ela zera sem
 * dar erro nenhum. Normalizar na escrita E na comparação evita esse modo de
 * falha silencioso, inclusive para os dados já gravados.
 *
 * "Grupo B" | "grupo b" | " b " | "B" -> "B"
 */
export function normalizeGroupName(value?: string | null): string | null {
  if (value === null || value === undefined) return null;

  const collapsed = String(value).trim().replace(/\s+/g, ' ');
  if (collapsed === '') return null;

  // Remove o prefixo "grupo"/"grupos" quando o usuário digita o rótulo inteiro
  const withoutPrefix = collapsed.replace(/^grupos?\s+/i, '').trim();
  const core = withoutPrefix === '' ? collapsed : withoutPrefix;

  return core.toLocaleUpperCase('pt-BR');
}
