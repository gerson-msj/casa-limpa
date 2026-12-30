import type { Cobertura } from "../componentes/cobertura"
import type { Dialogo } from "../componentes/dialogo"
import { parametrizarRota, Rotas, type Rota } from "../rotas"
import { httpStatus, type ErroHttp } from "./http.contracts"

const headersJson = {
    "Content-Type": "application/json"
}

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

type AcaoSucesso<T> = (data: T | undefined) => void | Promise<void>
type AcaoErro = (erro: ErroHttp) => void | Promise<void>

export function obterParametroRota(rota: Rota, nome: string): string | undefined {
    const padrao = new URLPattern({ pathname: rota })
    return padrao.exec(window.location.href)?.pathname.groups[nome]
}

export class Resposta<TResposta = undefined> {

    private readonly rota: string
    private acaoSucesso?: AcaoSucesso<TResposta>
    private acaoFalhaComunicacao?: () => void | Promise<void>
    private acaoFalhaInterna?: AcaoErro
    private acoesErro: Partial<Record<number, AcaoErro>> = {}
    private acaoErros?: AcaoErro
    private acaoEncerramento?: () => void | Promise<void>

    constructor(
        private readonly dialogo: Dialogo,
        rota: Rota,
        parametros: Record<string, string> = {},
        private readonly metodo: Method = "GET",
        private readonly corpo?: object,
        private readonly apresentarMensagens: boolean = true,
        private readonly cobertura?: Cobertura
    ) {
        this.rota = parametrizarRota(rota, parametros)
    }

    /**
     * Define uma ação para qualquer sucesso.
     */
    public sucesso(acao: AcaoSucesso<TResposta>): this {
        this.validarAcaoUnica(this.acaoSucesso)
        this.acaoSucesso = acao
        return this
    }

    /**
     * Define uma ação para o erro de falha de comunicação.
     */
    public falhaComunicacao(acao: () => void | Promise<void>): this {
        this.validarAcaoUnica(this.acaoFalhaComunicacao)
        this.acaoFalhaComunicacao = acao
        return this
    }

    /** Recebe o erro HTTP 500 completo. */
    public falhaInterna(acao: AcaoErro): this {
        this.validarAcaoUnica(this.acaoFalhaInterna)
        this.acaoFalhaInterna = acao
        return this
    }

    /**
     * Define uma ação para um ou mais status de erro, exceto 401 e 500.
     */
    public erro(status: number[], acao: AcaoErro): this {
        const codigos = new Set<number>()
        for (const codigo of status) {
            if (codigo === httpStatus.naoAutenticado || codigo === httpStatus.erroInterno) {
                throw new Error(`O status ${codigo} possui tratamento próprio.`)
            }
            if (codigos.has(codigo)) {
                throw new Error("Não é permitida a definição múltipla de tratativas.")
            }
            this.validarAcaoUnica(this.acoesErro[codigo])
            codigos.add(codigo)
        }
        for (const codigo of status) {
            this.acoesErro[codigo] = acao
        }
        return this
    }

    /**
     * Define uma ação padrão para status de erro sem ação específica, exceto 401 e 500.
     */
    public erros(acao: AcaoErro): this {
        this.validarAcaoUnica(this.acaoErros)
        this.acaoErros = acao
        return this
    }

    /**
     * Define a ação a ser executada após todas as tratativas.
     */
    public encerramento(acao: () => void | Promise<void>): this {
        this.validarAcaoUnica(this.acaoEncerramento)
        this.acaoEncerramento = acao
        return this
    }

    public async executar(): Promise<void> {
        const init: RequestInit = {
            method: this.metodo,
            headers: this.corpo ? headersJson : undefined,
            body: this.corpo ? JSON.stringify(this.corpo) : undefined
        }

        try {
            let resposta: Response
            this.cobertura?.exibir()
            try {
                resposta = await fetch(this.rota, init)
            } catch (error) {
                await this.tratarFalhaComunicacao(error)
                return
            }

            if (resposta.ok) {
                await this.tratarRespostaOk(resposta)
            } else if (resposta.status === httpStatus.naoAutenticado) {
                await this.tratarNaoAutenticado()
            } else if (resposta.status === httpStatus.erroInterno) {
                await this.tratarErroInterno(resposta)
            } else {
                await this.tratarErrosEsperados(resposta)
            }
        } finally {
            this.cobertura?.ocultar()
            await this.acaoEncerramento?.()
        }
    }

    private validarAcaoUnica<T>(acao: T | undefined): void {
        if (acao !== undefined) {
            throw new Error("Não é permitida a definição múltipla de tratativas.")
        }
    }

    private async exibirMensagem(mensagem: string): Promise<void> {
        this.cobertura?.ocultar()
        if (this.apresentarMensagens) {
            await this.dialogo.exibir({
                mensagem,
                corDialogo: "destrutivo",
                ok: "Ok",
                corOk: "primario",
                bloquearDispensar: true
            })
        }
    }

    private possuiJson(resposta: Response): boolean {
        const possuiBody = resposta.body !== null
        const ehJson = resposta.headers.get("Content-Type")?.includes("application/json") ?? false
        return possuiBody && ehJson
    }

    private async tratarRespostaOk(resposta: Response): Promise<void> {
        let corpoResposta: TResposta | undefined
        if (this.possuiJson(resposta)) {
            corpoResposta = await resposta.json() as TResposta
        }
        this.cobertura?.ocultar()
        await this.acaoSucesso?.(corpoResposta)
    }

    private async tratarFalhaComunicacao(error: unknown): Promise<void> {
        console.error(`Falha de comunicação em ${this.rota}: `, error)
        await this.exibirMensagem("Não foi possível confirmar o resultado da operação.<br>Verifique sua conexão.")
        await this.acaoFalhaComunicacao?.()
    }

    private async tratarNaoAutenticado(): Promise<void> {
        await this.exibirMensagem("Sua sessão expirou.<br>Entre novamente para continuar.")
        window.location.replace(Rotas.entrada)
    }

    private async lerErro(resposta: Response): Promise<ErroHttp> {
        const generico = { message: "Ocorreu um erro ao processar a solicitação." }
        if (!this.possuiJson(resposta)) return generico

        try {
            const erro = await resposta.json() as ErroHttp
            return typeof erro?.message === "string" && erro.message.trim() ? erro : generico
        } catch {
            return generico
        }
    }

    private async tratarErroInterno(resposta: Response): Promise<void> {
        const erro = await this.lerErro(resposta)
        console.error(`Falha interna em ${this.rota}:`, erro.message)
        await this.exibirMensagem(erro.message)
        await this.acaoFalhaInterna?.(erro)
    }

    private async tratarErrosEsperados(resposta: Response): Promise<void> {
        const erro = await this.lerErro(resposta)
        const acao = this.acoesErro[resposta.status] ?? this.acaoErros
        if (acao) {
            this.cobertura?.ocultar()
            await acao(erro)
        } else {
            await this.exibirMensagem(erro.message)
        }
    }
}
