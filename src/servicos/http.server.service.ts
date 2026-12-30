import { ehUuidV7, type Sessao } from "../dados"
import { obterIdUsuarioPorSessao } from "../recursos/sessao/sessao.repository"
import { httpStatus, type ErroHttp } from "./http.contracts"

export type AcaoHttp = (request: Bun.BunRequest) => Promise<Response>

export type AcaoHttpAutenticada = (idUsuario: string, request: Bun.BunRequest) => Promise<Response>

const listaAtivos = ["fragmentos", "estilos", "ilustracoes"] as const
type Ativo = (typeof listaAtivos)[number]

const nomeCookieSessao = "sessao"

export const headersSemCache = {
    "Cache-Control": "no-store"
}

export const headersJson = {
    "Content-Type": "application/json"
}

export async function lerJson<T extends object>(request: Request): Promise<T> {
    const dados: unknown = await request.json()

    if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
        throw new Error("O corpo da requisição deve ser um objeto JSON.")
    }

    return dados as T
}

export function respostaErro(erro: ErroHttp, status: number, headers?: HeadersInit): Response {
    return Response.json(erro, { status, headers })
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

export function acao(executar: AcaoHttp, mensagemErro = "Não foi possível concluir a operação."): AcaoHttp {
    return async (request) => {
        try {
            return await executar(request)
        } catch (error) {
            console.error(error)
            return respostaErro({ message: mensagemErro }, httpStatus.erroInterno, headersSemCache)
        }
    }
}

export function acaoAutenticada(executar: AcaoHttpAutenticada, mensagemErro?: string): AcaoHttp {
    return acao(async (request) => {
        const idSessao = request.cookies.get(nomeCookieSessao)

        if (!idSessao || !ehUuidV7(idSessao)) {
            removerCookie(request)
            return respostaErro({ message: "Sessão inválida" }, httpStatus.naoAutenticado)
        }

        const idUsuario = await obterIdUsuarioPorSessao(idSessao)

        if (!idUsuario) {
            removerCookie(request)
            return respostaErro({ message: "Sessão inválida" }, httpStatus.naoAutenticado)
        }

        return executar(idUsuario, request)
    }, mensagemErro)
}

export function exporDiretorioAtivo(ativo: Ativo): Record<string, Bun.Serve.DirectoryRouteOptions> {
    const base = Bun.pathToFileURL(`${process.cwd()}/`)
    const url = new URL(`src/ativos/${ativo}/`, base)
    const caminho = Bun.fileURLToPath(url)
    return { [`/ativos/${ativo}/*`]: { dir: caminho } }
}
