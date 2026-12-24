import { normalizarEspacos } from "../../servicos/html.service"
import { headersJson, lerJson, respostaErro, type AcaoHttpAutenticada } from "../../servicos/http.server.service"
import { httpStatus } from "../../servicos/http.contracts"
import { incluirItem, obterItens, obterItemPorNomeNormalizado } from "./item.repository"
import type { ModeloInclusaoItem, PedidoInclusaoItem } from "../home/home.inclusao"
import type { ModeloItem, RespostaListarItens } from "./item.contracts"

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

async function listarItens(idUsuario: string): Promise<ModeloItem[]> {
    const itens = await obterItens(idUsuario)
    return itens.map<ModeloItem>(item => ({
        id: item.id,
        nome: item.nome,
        nomeNormalizado: item.nomeNormalizado
    }))
}


