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

type MatrizAproximada = [anos: number, meses: number, dias: number, texto: string]

// Em ordem crescente, cada marco inicia uma faixa que vale até o próximo marco, sem incluí-lo.
const matrizAproximada: MatrizAproximada[] = [
    [0, 0, 0, "Hoje"],
    [0, 0, 1, "Ontem"],
    [0, 0, 2, "Há dois dias"],
    [0, 0, 3, "Há três dias"],
    [0, 0, 4, "Há quatro dias"],
    [0, 0, 5, "Há cinco dias"],
    [0, 0, 6, "Há seis dias"],

    [0, 0, 7, "Há cerca de uma semana"],
    [0, 0, 12, "Há cerca de duas semanas"],
    [0, 0, 19, "Há cerca de três semanas"],

    [0, 0, 24, "Há cerca de um mês"],
    [0, 1, 23, "Há cerca de dois meses"],
    [0, 2, 23, "Há cerca de três meses"],
    [0, 3, 23, "Há cerca de quatro meses"],
    [0, 4, 23, "Há cerca de cinco meses"],
    [0, 5, 23, "Há cerca de seis meses"],
    [0, 6, 23, "Há cerca de sete meses"],
    [0, 7, 23, "Há cerca de oito meses"],
    [0, 8, 23, "Há cerca de nove meses"],
    [0, 9, 23, "Há cerca de dez meses"],
    [0, 10, 23, "Há cerca de onze meses"],

    [0, 11, 23, "Há cerca de um ano"],
    [1, 4, 15, "Há cerca de um ano e meio"],
    [1, 10, 15, "Há cerca de dois anos"],
    [2, 0, 1, "Há bastante tempo"],
]

export function ultimaLimpezaAproximada(data: string): string | undefined {
    const hoje = obterDataHoje()
    const variacao = variacaoDatas(data, hoje)
    if (!variacao) {
        // Uma limpeza pode parecer futura por diferença de fuso horário.
        return ehData(data) && data > hoje ? "Hoje" : undefined
    }

    // Como a matriz está em ordem crescente, findLast percorre os marcos do maior
    // para o menor. Ao primeiro true, retorna a tupla do maior marco já alcançado.
    // Comparamos anos, meses e dias nessa ordem. A primeira unidade diferente
    // decide se o marco é menor que a variação. Se todas forem iguais, o <=
    // inclui o próprio dia em que a faixa começa.
    const marco = matrizAproximada.findLast(([anos, meses, dias]) => {
        if (anos !== variacao.anos) return anos < variacao.anos
        if (meses !== variacao.meses) return meses < variacao.meses
        return dias <= variacao.dias
    })

    return marco?.[3]
}

/**
 * Calcula o intervalo médio de dias entre datas.
 *
 * A soma das diferenças entre datas consecutivas é uma **soma telescópica**.
 * Cada data intermediária entra uma vez com sinal positivo e outra com
 * sinal negativo. Por exemplo, para os dias 1, 5 e 11 do mesmo mês,
 * (5 - 1) + (11 - 5) = 11 - 1 = 10 dias.
 * Assim, basta dividir a diferença entre a última e a primeira data
 * pelo número de intervalos, que é `datas.length - 1`.
 *
 * @param datas Lista crescente de datas.
 * @returns Variação média de dias entre datas, indefinido quando a lista tem menos que duas datas.
 */
export function calcularIntervaloMedio(datas: string[]): number | undefined {
    if (datas.length < 2) {
        return undefined
    }

    const msDia = 1000 * 60 * 60 * 24
    const primeira = new Date(datas[0]!)
    const ultima = new Date(datas[datas.length - 1]!)

    const variacao = (ultima.getTime() - primeira.getTime()) / msDia
    const media = variacao / (datas.length - 1)

    return Math.round(media)
}

type FaixaProximaLimpeza = [
    diasAte: number,
    texto: string
]


// Cada marco representa o limite superior da faixa, em dias.
const faixasProximaLimpeza: FaixaProximaLimpeza[] = [
    [0, "Quando for conveniente"],
    [1, "Amanhã"],
    [2, "Em dois dias"],
    [4, "Em poucos dias"],
    [6, "Em alguns dias"],
    [10, "Em cerca de uma semana"]
]

export function proximaLimpezaAproximada(diasRestantes: number): string | undefined {
    // A primeira faixa que comporta os dias restantes define o texto.
    const faixa = faixasProximaLimpeza.find(
        ([diasAte]) => diasRestantes <= diasAte
    )

    return faixa?.[1]
}
