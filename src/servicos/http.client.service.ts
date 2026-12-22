import type { Rotas } from "../rotas"
import { httpStatus } from "./http.status"

export const headersJson = {
    "Content-Type": "application/json"
}

export async function fetchAutenticado(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const resposta = await fetch(input, init)

    if (resposta.status === httpStatus.naoAutenticado) {
        window.location.replace("/")
    }

    return resposta
}

type MetodoComCorpo = "POST" | "PUT" | "PATCH"
type Rota = (typeof Rotas)[keyof typeof Rotas]

function prepararJson(request: object, method: MetodoComCorpo): RequestInit {
    return {
        method,
        headers: headersJson,
        body: JSON.stringify(request)
    }
}

export function fetchJson(
    rota: Rota,
    request: object,
    method: MetodoComCorpo = "POST"
): Promise<Response> {
    return fetch(rota, prepararJson(request, method))
}

export function fetchAutenticadoJson(
    rota: Rota,
    request: object,
    method: MetodoComCorpo = "POST"
): Promise<Response> {
    return fetchAutenticado(rota, prepararJson(request, method))
}
