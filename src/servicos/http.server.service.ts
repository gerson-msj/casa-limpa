import { ehUuidV7, type Sessao } from "../dados"
import { obterIdUsuarioPorSessao } from "../recursos/sessao/sessao.repository"
import { httpStatus } from "./http.status"

export type AcaoHttp = (request: Bun.BunRequest) => Promise<Response>

export type AcaoHttpAutenticada = (request: Bun.BunRequest, idUsuario: string) => Promise<Response>

const listaAtivos = ["fragmentos", "estilos"] as const
type Ativo = (typeof listaAtivos)[number]

const nomeCookieSessao = "sessao"

export const headersSemCache = {
    "Cache-Control": "no-store"
}

export async function lerJson<T extends object>(request: Request): Promise<T> {
    const dados: unknown = await request.json()

    if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
        throw new Error("O corpo da requisição deve ser um objeto JSON.")
    }

    return dados as T
}

export function respostaErro(message: string, status: number, headers?: HeadersInit): Response {
    const erro = new Error(message)
    return Response.json({ name: erro.name, message: erro.message }, { status, headers })
}

export function criarCookie(request: Bun.BunRequest, sessao: Sessao): void {
    const url = new URL(request.url)
    const httpLocal = url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)

    request.cookies.set(nomeCookieSessao, sessao.id, {
        path: "/",
        expires: sessao.dhValidade,
        httpOnly: true,
        sameSite: "lax",
        secure: Bun.env.RENDER === "true" || !httpLocal
    })
}

export function removerCookie(request: Bun.BunRequest): void {
    request.cookies.delete(nomeCookieSessao, { path: "/" })
}

export function autenticar(acao: AcaoHttpAutenticada): AcaoHttp {
    return async (request: Bun.BunRequest): Promise<Response> => {
        const idSessao = request.cookies.get(nomeCookieSessao)

        if (!idSessao || !ehUuidV7(idSessao)) {
            removerCookie(request)
            return respostaErro("Sessão inválida", httpStatus.naoAutenticado)
        }

        let idUsuario: string | undefined

        try {
            idUsuario = await obterIdUsuarioPorSessao(idSessao)
        } catch (error) {
            console.error(error)
            return respostaErro("Não foi possível validar a sessão.", httpStatus.erroInterno)
        }

        if (!idUsuario) {
            removerCookie(request)
            return respostaErro("Sessão inválida", httpStatus.naoAutenticado)
        }

        return acao(request, idUsuario)
    }
}

export function exporDiretorioAtivo(ativo: Ativo): Record<string, Bun.Serve.DirectoryRouteOptions> {
    const base = Bun.pathToFileURL(`${process.cwd()}/`)
    const url = new URL(`src/ativos/${ativo}/`, base)
    const caminho = Bun.fileURLToPath(url)
    return { [`/ativos/${ativo}/*`]: { dir: caminho } }
}
