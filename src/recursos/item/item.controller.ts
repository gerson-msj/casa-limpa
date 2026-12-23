import { normalizarEspacos } from "../../servicos/html.service"
import { lerJson, respostaErro, type AcaoHttpAutenticada } from "../../servicos/http.server.service"
import { httpStatus } from "../../servicos/http.contracts"
import { type ModeloInclusaoItem, type PedidoInclusaoItem } from "../home/home"
import { incluirItem, obterItemPorNomeNormalizado } from "./item.repository"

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


