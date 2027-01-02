import { db } from "../../dados";
import { ehData, obterDataHoje } from "../../servicos/data.service";
import { httpStatus, type ErroHttp } from "../../servicos/http.contracts";
import { lerJson, respostaErro, type AcaoHttpAutenticada } from "../../servicos/http.server.service";
import { atualizarItem, obterItemPorId } from "../item/item.repository";
import type { ModeloLimpeza, PedidoIncluirLimpeza, RespostaIncluirLimpeza } from "./limpeza";
import { incluirLimpeza } from "./limpeza.repository";

export const postLimpeza: AcaoHttpAutenticada = async (idUsuario, request) => {
    const { modeloLimpeza } = await lerJson<PedidoIncluirLimpeza>(request)

    const erro = await realizarPostLimpeza(idUsuario, modeloLimpeza)
    if (erro) {
        return respostaErro(erro, httpStatus.requisicaoInvalida)
    }

    return new Response(null, { status: httpStatus.semConteudo })
}

function validarPostLimpeza(modelo: ModeloLimpeza): Partial<Record<keyof ModeloLimpeza, string[]>> {
    const details: Partial<Record<keyof ModeloLimpeza, string[]>> = {}

    if (typeof modelo.data !== "string" || !ehData(modelo.data)) {
        details.data = ["A data informada é inválida."]
    } else if (modelo.data > obterDataHoje()) {
        details.data = ["A data da limpeza não pode ser posterior a hoje."]
    }

    if (modelo.anotacao && modelo.anotacao.length > 2000) {
        details.anotacao = ["A anotação desta limpeza pode ter até 2.000 caracteres."]
    }

    if (modelo.anotacaoPermanente && modelo.anotacaoPermanente.length > 2000) {
        details.anotacaoPermanente = ["A anotação permanente do item pode ter até 2.000 caracteres."]
    }

    return details
}

async function realizarPostLimpeza(idUsuario: string, modelo: ModeloLimpeza): Promise<ErroHttp | undefined> {
    const details = validarPostLimpeza(modelo)
    const item = await obterItemPorId(idUsuario, modelo.idItem)
    if (!item) {
        details.idItem = ["Item não localizado."]
    }

    if (!item || Object.keys(details).length > 0) {
        return { message: "Dados inválidos.", details }
    }

    const transacao = await db.transaction("write")

    try {
        const idLimpeza = await incluirLimpeza(modelo, transacao)
        if (!idLimpeza) {
            details.data = ["Já existe uma limpeza registrada para este item nessa data."]
            return { message: "Dados inválidos.", details }
        }

        if (modelo.anotacaoPermanenteAlterada) {
            item.anotacaoPermanente = modelo.anotacaoPermanente ?? null
            await atualizarItem(idUsuario, item, transacao)
        }

        await transacao.commit()
    } finally {
        transacao.close()
    }

}
