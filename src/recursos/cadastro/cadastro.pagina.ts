import type { Dialogo } from "../../componentes/dialogo"
import type { MensagemErro } from "../../componentes/mensagem-erro"
import type { Senha } from "../../componentes/senha"
import { Rotas } from "../../rotas"
import { headersJson } from "../../servicos/http.client.service"
import { httpStatus } from "../../servicos/http.status"
import type { CadastroModel, CadastroRequest, CadastroResponse } from "./cadastro.contracts"
import { validarCadastro } from "./cadastro.validacao"

export default class CadastroPagina {

    private form!: HTMLFormElement
    private nomeUsuario!: HTMLInputElement
    private senha: Senha
    private confirmacaoSenha!: HTMLInputElement
    private cadastrar!: HTMLButtonElement
    private mensagemErro: MensagemErro
    private dialogo: Dialogo
    private il02!: HTMLImageElement
    private cadastroEmAndamento = false

    private get cadastro(): CadastroModel {
        return {
            nomeUsuario: this.nomeUsuario.value,
            senha: this.senha.value,
            confirmacaoSenha: this.confirmacaoSenha.value
        }
    }

    constructor(
        dialogo: Dialogo,
        senha: Senha,
        mensagemErro: MensagemErro
    ) {
        this.form = document.querySelector<HTMLFormElement>("#form")!
        this.nomeUsuario = document.querySelector("#nomeUsuario")!
        this.senha = senha
        this.confirmacaoSenha = document.querySelector("#confirmacaoSenha")!
        this.cadastrar = document.querySelector("#cadastrar")!
        this.mensagemErro = mensagemErro
        this.dialogo = dialogo
        this.il02 = document.querySelector("#il-02")!
        this.definirComportamento()
    }

    public definirComportamento(): void {
        this.cadastrar.disabled = true

        this.form.addEventListener("submit", async (ev) => {
            ev.preventDefault()
            if (!this.cadastrar.disabled) {
                const cadastroValido = await this.validarCadastro()
                if (!cadastroValido) {
                    return
                }

                this.realizarCadastro()
            }
        })

        this.nomeUsuario.focus()

        this.nomeUsuario.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("nomeUsuario")
        })

        this.senha.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("senha")
            this.mensagemErro.removerErroCampo("confirmacaoSenha")
        })

        this.confirmacaoSenha.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("confirmacaoSenha")
        })
    }

    private atualizarEstadoBotaoCadastrar(): void {
        const { nomeUsuario, senha, confirmacaoSenha } = this.cadastro
        this.cadastrar.disabled = this.cadastroEmAndamento || !nomeUsuario || !senha || !confirmacaoSenha
    }

    public async aguardarImagem() {
        await this.il02.decode()
    }

    private async validarCadastro(): Promise<boolean> {
        const validacoes = validarCadastro(this.cadastro)
        if (!!validacoes) {
            Object.entries(validacoes).forEach(([campo, mensagens]) => {
                mensagens.forEach(mensagem => this.mensagemErro.incluirErroCampo(campo, mensagem))
            })
            return false
        } else {
            return true
        }
    }

    private async realizarCadastro(): Promise<void> {
        if (this.cadastroEmAndamento) return

        this.cadastroEmAndamento = true
        this.atualizarEstadoBotaoCadastrar()

        const dados: CadastroRequest = { cadastro: this.cadastro }

        try {
            const resposta = await fetch(Rotas.apiCadastro, {
                method: "POST",
                headers: headersJson,
                body: JSON.stringify(dados)
            })

            if (resposta.status === httpStatus.semConteudo) {
                await this.cadastroSucesso()
                return
            }

            if (resposta.status === httpStatus.requisicaoInvalida) {
                await this.cadastroErro(resposta)
                return
            }

            throw new Error("Resposta inesperada do cadastro.")
        } catch {
            await this.dialogo.exibir({
                mensagem: "Não foi possível confirmar o resultado da operação.",
                ok: "OK"
            })
        } finally {
            this.cadastroEmAndamento = false
            this.atualizarEstadoBotaoCadastrar()
        }
    }

    private async cadastroSucesso(): Promise<void> {
        await this.dialogo.exibir({
            titulo: "Cadastro concluído",
            mensagem: "Sua conta foi criada e você já está conectado.",
            ok: "OK",
            bloquearDispensar: true
        })

        window.location.replace(Rotas.home)
    }

    private async cadastroErro(resposta: Response): Promise<void> {
        const { erroCadastro } = await resposta.json() as CadastroResponse
        if (erroCadastro && Object.keys(erroCadastro).length > 0) {
            for (const [campo, mensagens] of Object.entries(erroCadastro)) {
                for (const mensagem of mensagens) {
                    this.mensagemErro.incluirErroCampo(campo, mensagem)
                }
            }
            return
        }

        await this.dialogo.exibir({
            mensagem: "Não foi possível concluir o cadastro.",
            ok: "OK"
        })
    }
}
