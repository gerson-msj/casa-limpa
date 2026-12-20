import { ehUuidV7 } from "../../dados"
import { headersSemCache, respostaErro } from "../../servicos/http.server.service"
import { Rotas, type Acao } from "../../rotas"
import { obterSessaoPorId } from "./sessao.repository"

export type sessaoResponse = {
    autenticado: boolean
}

export const consultarSessao: Record<string, Acao> = {
    [Rotas.apiSessao]: async (request: Bun.BunRequest): Promise<Response> => {
        let autenticado = false;
        const valor = request.cookies.get("sessao");

        if (!!valor && ehUuidV7(valor)) {
            try {
                const sessao = await obterSessaoPorId(valor);
                autenticado = !!sessao && sessao.dhValidade.getTime() > Date.now();
            } catch (erro) {
                console.error("Erro ao consultar sessão:", erro);
                return respostaErro(
                    "Não foi possível consultar a sessão.",
                    500,
                    headersSemCache,
                );
            }
        }

        const response: sessaoResponse = { autenticado };

        return Response.json(response, {
            status: 200,
            headers: headersSemCache,
        });
    },
};

