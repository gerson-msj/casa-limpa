import { criarCookie, lerJson, respostaErro } from "../../servicos/http.server.service";
import { httpStatus } from "../../servicos/http.status";
import type { CadastroRequest, CadastroResponse } from "./cadastro.contracts";
import { realizarCadastro } from "./cadastro.server.service";

export async function tratarPostCadastro(request: Bun.BunRequest): Promise<Response> {
    try {
        const cadastroRequest = await lerJson<CadastroRequest>(request)
        const { sessao, erroCadastro } = await realizarCadastro(cadastroRequest.cadastro)
        if (erroCadastro) {
            const responseData: CadastroResponse = { erroCadastro }
            return Response.json(responseData, { status: httpStatus.requisicaoInvalida })
        }

        criarCookie(request, sessao!)
        return new Response(null, { status: httpStatus.semConteudo })
    } catch (error) {
        console.error(error)
        return respostaErro("Não foi possível concluir o cadastro.", httpStatus.erroInterno)
    }
}
