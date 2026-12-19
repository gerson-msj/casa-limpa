import type { Dialogo } from "../../componentes/dialogo"
import type { MensagemErro } from "../../componentes/mensagem-erro"
import type { Senha } from "../../componentes/senha"
import type { CadastroModel } from "./cadastro.contracts"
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
        this.form.addEventListener("submit", (ev) => {
            ev.preventDefault()
            if (!this.cadastrar.disabled) {
                this.realizarCadastro()
            } 
        })

        this.nomeUsuario.focus()

        const reacaoBotaoCadastrar = () => {
            this.cadastrar.disabled = 
                this.nomeUsuario.value == ""
                || this.senha.value == ""
                || this.confirmacaoSenha.value == ""
        }

        this.nomeUsuario.addEventListener("input", () => {
            reacaoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("nomeUsuario")
        })

        this.senha.addEventListener("input", () => {
            reacaoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("senha")
        })

        this.confirmacaoSenha.addEventListener("input", () => {
            reacaoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("confirmacaoSenha")
        })
    }

    public async aguardarImagem() {
        await this.il02.decode()
    }

    private async realizarCadastro() {
        const cadastro: CadastroModel = {
            nomeUsuario: this.nomeUsuario.value,
            senha: this.senha.value,
            confirmacaoSenha: this.confirmacaoSenha.value
        }

        const validacoes = validarCadastro(cadastro)
        if(!!validacoes){
            Object.entries(validacoes).forEach(([campo, mensagens]) => {
                mensagens.forEach(mensagem => this.mensagemErro.incluirErroCampo(campo, mensagem))
            })
        } else {
            alert("Cadastrar")
        }
    }
}
