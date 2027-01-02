import { headersJson, lerJson, respostaErro, type AcaoHttpAutenticada } from "../../servicos/http.server.service"
import { httpStatus } from "../../servicos/http.contracts"
import type { PedidoInclusaoItem } from "../home/home.inclusao"
import type { RespostaListarItens } from "./item.contracts"
import { listarItens, obterItem, realizarInclusao } from "./item.service"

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



