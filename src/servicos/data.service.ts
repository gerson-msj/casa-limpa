/**
 * Gera a data e hora atuais em UTC, deslocadas pelo número de dias informado.
 * O resultado usa o formato ISO 8601, por exemplo: 2026-12-30T12:00:00.000Z.
 */
export function gerarDataHoraUtc(dias = 0): string {
    const data = new Date()
    data.setUTCDate(data.getUTCDate() + dias)
    return data.toISOString()
}

const formatoDataSaoPaulo = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo"
})

/**
 * Obtém a data atual no fuso de São Paulo, no formato yyyy-MM-dd.
 */
export function obterDataHoje(): string {
    return formatoDataSaoPaulo.format(new Date())
}

/**
 * Verifica se o texto representa uma data válida no formato yyyy-MM-dd.
 */
export function ehData(valor: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor.startsWith("0000-")) return false

    const data = new Date(valor)
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor
}

/**
 * Calcula quantos dias de calendário separam dataInicial de dataFinal.
 * As datas devem estar no formato yyyy-MM-dd. O resultado é positivo quando
 * dataFinal é posterior, zero quando são iguais e negativo quando é anterior.
 * Se dataFinal não for informada, usa a data atual no fuso de São Paulo.
 */
export function variacaoDias(dataInicial: string, dataFinal = obterDataHoje()): number {
    const inicio = Date.parse(`${dataInicial}T00:00:00Z`)
    const fim = Date.parse(`${dataFinal}T00:00:00Z`)

    return (fim - inicio) / (1000 * 60 * 60 * 24)
}
