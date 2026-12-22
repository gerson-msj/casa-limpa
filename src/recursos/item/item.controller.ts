import { normalizarEspacos, normalizarTexto } from "../../servicos/html.service"
import { lerJson, respostaErro } from "../../servicos/http.server.service"
import { httpStatus } from "../../servicos/http.status"
import { type ModeloInclusaoItem, type PedidoInclusaoItem } from "../home/home"
import { obterItemPorNomeNormalizado } from "./item.repository"


export async function postItem(request: Bun.BunRequest, idUsuario: string): Promise<Response> {
    try {
        const { modelo } = await lerJson<PedidoInclusaoItem>(request)

        const nome = normalizarEspacos(modelo.nome)

        if (nome === "") {

        }


        return new Response(null, { status: httpStatus.semConteudo })
    } catch (error) {
        console.error(error)
        return respostaErro("Não foi possível concluir a inclusão do item.", httpStatus.erroInterno)
    }
}

async function realizarInclusao(item: ModeloInclusaoItem): Promise<string | undefined> {
    const nome = normalizarEspacos(item.nome)
    if (nome === "") {
        return "O nome deve ser informado."
    }

    const nomeNormalizado = normalizarTexto(nome)


    //const item = await obterItemPorNomeNormalizado(nome)

}


