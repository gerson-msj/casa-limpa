import { calcularIntervaloMedio, proximaLimpezaAproximada, ultimaLimpezaAproximada, variacaoDias } from "../../servicos/data.service"
import { normalizarEspacos } from "../../servicos/html.service"
import type { ModeloInclusaoItem } from "../home/home.inclusao"
import type { ItemEstado, ModeloObterItem, ModeloObterItens } from "./item.contracts"
import { incluirItem, obterItemPorId, obterItemPorNomeNormalizado, obterItens } from "./item.repository"

type erroInclusao = {
    motivo: "validacao" | "duplicidade",
    mensagem: string
}
export async function realizarInclusao(idUsuario: string, modelo: ModeloInclusaoItem): Promise<erroInclusao | undefined> {
    const nome = normalizarEspacos(modelo.nome)
    if (nome === "") {
        return { motivo: "validacao", mensagem: "O nome não foi informado." }
    }

    const item = await obterItemPorNomeNormalizado(idUsuario, nome)
    if (!!item) {
        return { motivo: "duplicidade", mensagem: "Já existe um item com esse nome." }
    }

    await incluirItem(idUsuario, nome)
    return undefined
}

export async function obterItem(idUsuario: string, id?: string): Promise<ModeloObterItem | undefined> {
    const item = !!id ? await obterItemPorId(idUsuario, id) : undefined
    if (!item) {
        return undefined
    }

    return {
        id: item.id,
        nome: item.nome,
        nomeNormalizado: item.nomeNormalizado,
        anotacaoPermanente: item.anotacaoPermanente,
    }
}

export async function listarItens(idUsuario: string): Promise<ModeloObterItens[]> {
    const itensAgrupados = await obterItens(idUsuario)

    return itensAgrupados.map(i => {
        const item: ModeloObterItens = {
            id: i.id,
            nome: i.nome,
            nomeNormalizado: i.nomeNormalizado,
            anotacaoPermanente: i.anotacaoPermanente,
            estado: "semRegistros"
        }

        const ultimaData = i.datasLimpeza.at(-1)
        if (ultimaData === undefined) {
            return item
        }

        item.ultimaLimpeza = ultimaLimpezaAproximada(ultimaData)

        const intervaloMedio = calcularIntervaloMedio(i.datasLimpeza)
        if (intervaloMedio === undefined) {
            item.estado = "conhecendoRitmo"
            return item
        }

        const diasTranscorridos = Math.max(0, variacaoDias(ultimaData))
        item.estado = descobrirEstado(intervaloMedio, diasTranscorridos)

        if (item.estado === "proximoDeUmaLimpeza" || item.estado === "limpezaSugerida") {
            const diasRestantes = intervaloMedio - diasTranscorridos
            item.proximaLimpeza = proximaLimpezaAproximada(diasRestantes)
        }

        return item
    })
}

export function descobrirEstado(intervaloMedio: number, diasTranscorridos: number): ItemEstado {
    // Cada fator representa uma fração do intervalo médio.
    const fatorPeriodoLimpo = 0.5
    const fatorPeriodoAproximacao = 0.2

    // Arredonda a duração para cima, até o limite de 30 dias.
    const periodoLimpo = Math.min(30, Math.ceil(intervaloMedio * fatorPeriodoLimpo))

    // A aproximação inicial varia de 1 a 10 dias.
    const periodoAproximacao = Math.min(10, Math.max(1, Math.round(intervaloMedio * fatorPeriodoAproximacao)))

    // Determina o dia em que começa a aproximação, contado desde a última limpeza.
    const inicioAproximacao = intervaloMedio - periodoAproximacao

    // A limpeza recente começa no dia zero e tem prioridade sobre a aproximação.
    if (diasTranscorridos < periodoLimpo) {
        return "limpo"
    }

    // A sugestão começa quando os dias transcorridos atingem o intervalo médio.
    if (diasTranscorridos >= intervaloMedio) {
        return "limpezaSugerida"
    }

    // A aproximação inclui seu dia inicial e termina na véspera da sugestão.
    if (diasTranscorridos >= inicioAproximacao) {
        return "proximoDeUmaLimpeza"
    }

    // O ritmo habitual ocupa o intervalo entre a limpeza recente e a aproximação.
    return "normal"
}
