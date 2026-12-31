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

/**
 * Indica se o ano é bissexto segundo o calendário gregoriano:
 * anos divisíveis por 4 são bissextos, exceto os divisíveis por 100,
 * a menos que também sejam divisíveis por 400.
 */
function ehBissexto(ano: number): boolean {
    const regra004 = ano % 4 === 0
    const regra100 = ano % 100 !== 0
    const regra400 = ano % 400 === 0

    return (regra004 && regra100) || regra400
}

/**
 * Retorna a quantidade de dias do mês informado, considerando o ano bissexto
 * em fevereiro. Espera mês inteiro entre 1 e 12 e ano inteiro válido.
 * Para os demais meses, a fórmula alterna 30 e 31 dias e ajusta o grupo
 * a partir de agosto, quando a sequência reinicia.
 */
function diasNoMes(mes: number, ano: number): number {
    if (mes === 2) {
        return ehBissexto(ano) ? 29 : 28
    }

    const grupo = Math.floor(mes / 8)
    return 30 + ((mes + grupo) % 2)
}

/**
 * Apresenta quanto tempo passou desde a última limpeza, arredondado para a
 * unidade mais próxima conforme as regras da Home.
 * Retorna undefined se uma das datas não for válida.
 */
export function ultimaLimpezaAproximada(
    dataLimpeza: string,
    dataReferencia: string = obterDataHoje()
): string | undefined {
    if (!ehData(dataLimpeza) || !ehData(dataReferencia)) return undefined

    const diasPassados = variacaoDias(dataLimpeza, dataReferencia)
    if (diasPassados <= 0) return "Hoje"
    if (diasPassados === 1) return "Ontem"
    if (diasPassados <= 6) return `Há ${numeroPorExtenso(diasPassados)} dias`

    const primeiroMes = adicionarMesesDeCalendario(dataLimpeza, 1)
    if (dataReferencia < primeiroMes) {
        const semanas = Math.round(diasPassados / 7)
        const aproximada = diasPassados % 7 !== 0
        return formatarPeriodo("semana", semanas, aproximada)
    }

    const primeiroAno = adicionarMesesDeCalendario(dataLimpeza, 12)
    if (dataReferencia < primeiroAno) {
        let mesesCompletos = diferencaMeses(dataLimpeza, dataReferencia)
        if (adicionarMesesDeCalendario(dataLimpeza, mesesCompletos) > dataReferencia) {
            mesesCompletos -= 1
        }

        const inicioDoMes = adicionarMesesDeCalendario(dataLimpeza, mesesCompletos)
        const inicioDoProximoMes = adicionarMesesDeCalendario(dataLimpeza, mesesCompletos + 1)
        const diasDoTrecho = variacaoDias(inicioDoMes, dataReferencia)
        const diasDoMes = variacaoDias(inicioDoMes, inicioDoProximoMes)
        const mesesArredondados = mesesCompletos + (diasDoTrecho * 2 >= diasDoMes ? 1 : 0)

        if (mesesArredondados === 12) {
            return formatarPeriodo("ano", 1, dataReferencia !== primeiroAno)
        }

        const dataDoMesArredondado = adicionarMesesDeCalendario(dataLimpeza, mesesArredondados)
        return formatarPeriodo("mês", mesesArredondados, dataReferencia !== dataDoMesArredondado)
    }

    let anosCompletos = new Date(`${dataReferencia}T00:00:00Z`).getUTCFullYear()
        - new Date(`${dataLimpeza}T00:00:00Z`).getUTCFullYear()
    if (adicionarMesesDeCalendario(dataLimpeza, anosCompletos * 12) > dataReferencia) {
        anosCompletos -= 1
    }

    const inicioDoAno = adicionarMesesDeCalendario(dataLimpeza, anosCompletos * 12)
    const inicioDoProximoAno = adicionarMesesDeCalendario(dataLimpeza, (anosCompletos + 1) * 12)
    const diasDoTrecho = variacaoDias(inicioDoAno, dataReferencia)
    const diasDoAno = variacaoDias(inicioDoAno, inicioDoProximoAno)
    const anosArredondados = anosCompletos + (diasDoTrecho * 2 >= diasDoAno ? 1 : 0)
    const dataDoAnoArredondado = adicionarMesesDeCalendario(dataLimpeza, anosArredondados * 12)

    return formatarPeriodo("ano", anosArredondados, dataReferencia !== dataDoAnoArredondado)
}

function diferencaMeses(dataInicial: string, dataFinal: string): number {
    const inicio = new Date(`${dataInicial}T00:00:00Z`)
    const fim = new Date(`${dataFinal}T00:00:00Z`)
    return (fim.getUTCFullYear() - inicio.getUTCFullYear()) * 12
        + fim.getUTCMonth() - inicio.getUTCMonth()
}

function adicionarMesesDeCalendario(data: string, meses: number): string {
    const [anoInicial, mesInicial, diaInicial] = data.split("-").map(Number) as [number, number, number]
    const indiceMes = anoInicial * 12 + mesInicial - 1 + meses
    const ano = Math.floor(indiceMes / 12)
    const mes = indiceMes % 12 + 1
    const dia = Math.min(diaInicial, diasNoMes(mes, ano))

    return `${String(ano).padStart(4, "0")}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`
}

function formatarPeriodo(unidade: "semana" | "mês" | "ano", quantidade: number, aproximada: boolean): string {
    const feminino = unidade === "semana"
    const numero = numeroPorExtenso(quantidade, feminino)
    const quantidadeTexto = aproximada ? `cerca de ${numero}` : numero
    const unidadeTexto = unidade === "mês"
        ? quantidade === 1 ? "mês" : "meses"
        : quantidade === 1 ? unidade : `${unidade}s`

    return `Há ${quantidadeTexto} ${unidadeTexto}`
}

function numeroPorExtenso(numero: number, feminino = false): string {
    const unidades = feminino
        ? ["zero", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"]
        : ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"]
    const especiais = ["dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"]
    const dezenas = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"]

    if (numero < 10) return unidades[numero] ?? String(numero)
    if (numero < 20) return especiais[numero - 10] ?? String(numero)
    if (numero < 100) {
        const dezena = Math.floor(numero / 10)
        const unidade = numero % 10
        const textoDezena = dezenas[dezena] ?? String(numero)
        return unidade === 0 ? textoDezena : `${textoDezena} e ${unidades[unidade] ?? unidade}`
    }

    if (numero < 1000) {
        const centenas = feminino
            ? ["", "cento", "duzentas", "trezentas", "quatrocentas", "quinhentas", "seiscentas", "setecentas", "oitocentas", "novecentas"]
            : ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"]
        if (numero === 100) return "cem"

        const centena = centenas[Math.floor(numero / 100)] ?? String(numero)
        const resto = numero % 100
        return resto === 0 ? centena : `${centena} e ${numeroPorExtenso(resto, feminino)}`
    }

    const milhares = Math.floor(numero / 1000)
    const resto = numero % 1000
    const textoMilhar = milhares === 1 ? "mil" : `${numeroPorExtenso(milhares)} mil`
    if (resto === 0) return textoMilhar

    const conjuncao = resto < 100 || resto % 100 === 0 ? " e " : " "
    return `${textoMilhar}${conjuncao}${numeroPorExtenso(resto, feminino)}`
}

type RetornoVariacaoDatas = {
    anos: number
    meses: number
    dias: number
}
/**
 * Calcula a diferença de calendário entre duas datas como anos, meses e dias.
 * Usa uma **subtração em unidades mistas**, de baixo para cima: primeiro dias,
 * depois meses e por fim anos. Quando faltam dias, toma emprestado um mês e
 * soma a duração real dele (28, 29, 30 ou 31 dias, conforme mês e ano).
 * Quando faltam meses, toma emprestado um ano, equivalente a 12 meses.
 * Os anos são a unidade maior e não precisam tomar emprestado de outra unidade.
 * Retorna undefined se alguma data for inválida ou se a inicial vier depois da final.
 */
export function variacaoDatas(dataInicial: string, dataFinal: string = obterDataHoje()): RetornoVariacaoDatas | undefined {
    // As strings yyyy-MM-dd podem ser comparadas em ordem lexicográfica.
    if ((!ehData(dataInicial) || !ehData(dataFinal)) || dataInicial > dataFinal) {
        return undefined
    }

    // Interpreta as datas em UTC para que os componentes de calendário não
    // dependam do fuso horário da máquina que executa a função.
    const inicio = new Date(`${dataInicial}T00:00:00Z`)
    const fim = new Date(`${dataFinal}T00:00:00Z`)

    const diaInicial = inicio.getUTCDate()
    const mesInicial = inicio.getUTCMonth() + 1
    const anoInicial = inicio.getUTCFullYear()

    const diaFinal = fim.getUTCDate()
    const mesFinal = fim.getUTCMonth() + 1
    const anoFinal = fim.getUTCFullYear()

    let diaSoma = diaFinal
    let mesSoma = mesFinal
    let anoSoma = anoFinal

    // Se não há dias suficientes no final, toma emprestado o mês anterior.
    // Ao emprestar, soma à parte dos dias a duração real daquele mês.
    while (diaSoma < diaInicial) {
        // Janeiro toma emprestado dezembro do ano anterior.
        if (mesFinal - 1 <= 0) {
            mesSoma = 12
            anoSoma -= 1
        } else {
            mesSoma -= 1
        }
        diaSoma += diasNoMes(mesSoma, anoSoma)
    }

    // Depois do ajuste dos dias, se o mês final ficou antes do inicial,
    // toma emprestado um ano para que a diferença em meses seja positiva.
    if (mesSoma < mesInicial) {
        anoSoma -= 1
        mesSoma += 12
    }

    // Subtrai os componentes já ajustados para obter a variação final.
    return {
        anos: anoSoma - anoInicial,
        meses: mesSoma - mesInicial,
        dias: diaSoma - diaInicial
    }
}

