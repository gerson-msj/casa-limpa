import { ehUuidV7 } from "../../dados"
import { headersSemCache, removerCookie } from "../../servicos/http.server.service"
import { obterSessaoPorId } from "./sessao.repository"
import { encerrarSessao } from "./sessao.server.service"
import { httpStatus } from "../../servicos/http.contracts"

export type sessaoResponse = {
    autenticado: boolean
}

export async function consultarSessao(request: Bun.BunRequest): Promise<Response> {
    let autenticado = false;
    const valor = request.cookies.get("sessao");

    if (!!valor && ehUuidV7(valor)) {
        const sessao = await obterSessaoPorId(valor);
        autenticado = !!sessao && sessao.dhValidade.getTime() > Date.now();
    }

    const response: sessaoResponse = { autenticado };

    return Response.json(response, {
        status: 200,
        headers: headersSemCache,
    });
}

export async function removerSessao(request: Bun.BunRequest): Promise<Response> {
    await encerrarSessao(request.cookies.get("sessao"))
    removerCookie(request)
    return new Response(null, { status: httpStatus.semConteudo, headers: headersSemCache })
}
