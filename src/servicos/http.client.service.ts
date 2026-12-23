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

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
type MetodoComCorpo = "POST" | "PUT" | "PATCH"
type Rota = (typeof Rotas)[keyof typeof Rotas]

function prepararJson<TRequest>(request: TRequest, method: MetodoComCorpo): RequestInit {
    return {
        method,
        headers: headersJson,
        body: JSON.stringify(request)
    }
}

export function fetchJson<TRequest>(
    rota: Rota,
    request: TRequest,
    method: MetodoComCorpo = "POST"
): Promise<Response> {
    return fetch(rota, prepararJson(request, method))
}

export function fetchAutenticadoJson<TRequest>(
    rota: Rota,
    request: TRequest,
    method: MetodoComCorpo = "POST"
): Promise<Response> {
    return fetchAutenticado(rota, prepararJson(request, method))
}

type AcaoSucesso<T> = (data: T | undefined) => void | Promise<void>
type AcaoErro = (message: string) => void | Promise<void>
type StatusErro =
    | typeof httpStatus.requisicaoInvalida
    | typeof httpStatus.naoEncontrado
    | typeof httpStatus.conflito

class Resposta<TResposta = undefined> {

    private rota: Rota
    private metodo: Method
    private corpo?: object
    private resposta!: Response
    private corpoResposta?: TResposta
    

    constructor(
        rota: Rota,
        metodo: Method = "GET",
        corpo?: object
    ) {
        this.rota = rota
        this.metodo = metodo
        this.corpo = corpo
    }

    public async executar(): Promise<void> {
        const init: RequestInit = {
            method: this.metodo,
            headers: this.corpo ? headersJson : undefined,
            body: this.corpo ? JSON.stringify(this.corpo) : undefined
        }

        try {
            this.resposta = await fetch(this.rota, init)
        } catch (error) {
            console.error(`Falha de comunicação em ${this.rota}: `, error)
            await this.acaoFalhaComunicacao?.()
            return
        }

        if (this.resposta.ok) {
            const posssuiBody = this.resposta.body !== null
            const ehJson = this.resposta.headers.get("Content-Type")?.includes("application/json") ?? false
            if (posssuiBody && ehJson) {
                this.corpoResposta = await this.resposta.json()
            }
            await this.acaoSucesso?.(this.corpoResposta)
            return
        }

        if (this.resposta.status === httpStatus.naoAutenticado) {
            window.location.replace("/")
            return
        }

        if (this.resposta.status === httpStatus.erroInterno) {
            const { message: mensagem } = await this.resposta.json() as { message: string }

            if (this.acaoFalhaInterna) {
                await this.acaoFalhaInterna(mensagem)
            } else {
                console.error(`Falha interna em ${this.rota}:`, mensagem)
            }
            return
        }

        const acao = this.acoesErro[this.resposta.status] ?? this.acaoErros
        if (acao) {
            const erro = await this.resposta.json() as { message: string }
            await acao(erro.message)
            return
        }
    }

    private acaoSucesso?: AcaoSucesso<TResposta>
    /**
     * Definie uma ação para qualquer sucesso.
     */
    public sucesso(acao: AcaoSucesso<TResposta>): this {
        this.acaoSucesso = acao
        return this
    }

    private acaoFalhaComunicacao?: () => void | Promise<void>
    /**
     * Define uma ação para o erro de falha de comunicação.
     */
    public falhaComunicacao(acao: () => void | Promise<void>): this {
        this.acaoFalhaComunicacao = acao
        return this
    }

    private acaoFalhaInterna?: AcaoErro
    /** Recebe a mensagem do servidor em caso de erro HTTP 500. */
    public falhaInterna(acao: AcaoErro): this {
        this.acaoFalhaInterna = acao
        return this
    }

    private acoesErro: Partial<Record<number, AcaoErro>> = {}
    /**
     * Define uma ação para um ou mais tipo de erro esperado.
     */
    public erro(status: StatusErro[], acao: AcaoErro): this {
        status.forEach(codigo => this.acoesErro[codigo] = acao)
        return this
    }

    private acaoErros?: AcaoErro    
    /**
     * Define uma ação padrão para qualquer tipo de erro esperado.
     */
    public erros(acao: AcaoErro): this {
        this.acaoErros = acao
        return this
    }
}

export function requisicao<TResposta = undefined>(rota: Rota, metodo: Method = "GET", corpo?: object): Resposta<TResposta> {
    return new Resposta<TResposta>(rota, metodo, corpo)
}

