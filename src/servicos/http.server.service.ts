import type { Sessao } from "../dados"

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
