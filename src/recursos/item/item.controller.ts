import { normalizarEspacos } from "../../servicos/html.service"
import { headersJson, lerJson, respostaErro, type AcaoHttpAutenticada } from "../../servicos/http.server.service"
import { httpStatus } from "../../servicos/http.contracts"
import { incluirItem, obterItens, obterItemPorId, obterItemPorNomeNormalizado } from "./item.repository"
import type { ModeloInclusaoItem, PedidoInclusaoItem } from "../home/home.inclusao"
import type { ModeloObterItem, ModeloObterItens, RespostaListarItens } from "./item.contracts"
import type { Item } from "../../dados"
import { ultimaLimpezaAproximada } from "../../servicos/data.service"

export const postItem: AcaoHttpAutenticada = async (idUsuario, request) => {
    const { modelo } = await lerJson<PedidoInclusaoItem>(request)

    const resultadoInclusao = await realizarInclusao(idUsuario, modelo)

    if (resultadoInclusao) {
        const status = resultadoInclusao.motivo === "validacao"
            ? httpStatus.requisicaoInvalida
            : httpStatus.conflito

        return respostaErro({ message: resultadoInclusao.mensagem }, status)
    }

    return new Response(null, { status: httpStatus.semConteudo })
}

export const getItens: AcaoHttpAutenticada = async (idUsuario) => {
    const itens = await listarItens(idUsuario)
    const resposta: RespostaListarItens = { itens }
    return new Response(JSON.stringify(resposta), {
        status: httpStatus.sucesso,
        headers: headersJson
    })
}

export const getItem: AcaoHttpAutenticada = async (idUsuario, request) => {
    const item = await obterItem(idUsuario, request.params.id)
    if (!item) {
        return new Response(null, { status: httpStatus.naoEncontrado })
    }

    return new Response(JSON.stringify(item), {
        status: httpStatus.sucesso,
        headers: headersJson
    })
}

async function obterItem(idUsuario: string, id?: string): Promise<ModeloObterItem | undefined> {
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

type erroInclusao = {
    motivo: "validacao" | "duplicidade",
    mensagem: string
}

async function realizarInclusao(idUsuario: string, modelo: ModeloInclusaoItem): Promise<erroInclusao | undefined> {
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

export async function listarItens(idUsuario: string): Promise<ModeloObterItens[]> {
    const itens: ModeloObterItens[] = []
    const itensAgrupados = await obterItens(idUsuario)

    itensAgrupados.forEach(i => {
        const item: ModeloObterItens = {
            id: i.id,
            nome: i.nome,
            nomeNormalizado: i.nomeNormalizado,
            anotacaoPermanente: i.anotacaoPermanente,
            estado: "semRegistros",
            ultimaLimpeza: undefined
        }

        if (i.datasLimpeza.length > 0) {
            item.ultimaLimpeza = ultimaLimpezaAproximada(i.datasLimpeza[0]!)
        }

        if (i.datasLimpeza.length === 1) {
            item.estado = "conhecendoRitmo"
        }

        itens.push(item)
    })

    return itens
}


