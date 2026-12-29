import { incluirCabecalho } from "../../componentes/cabecalho";
import { iniciarPagina } from "../../componentes/carga";
import { Dialogo, incluirDialogo } from "../../componentes/dialogo";
import { incluirMensagemErro, MensagemErro } from "../../componentes/mensagem-erro";
import { incluirSenha, Senha } from "../../componentes/senha";
import { Rotas } from "../../rotas";
import { httpStatus } from "../../servicos/http.contracts";
import ManipuladorPagina from "../manipulador-pagina";
import { validarSessaoCliente } from "../sessao/sessao.client.service";
import { validarCadastro } from "./cadastro.validacao";

const campos = {
    nomeUsuario: HTMLInputElement,
    senha: Senha,
    confirmacaoSenha: HTMLInputElement
}

const controles = {
    form: HTMLFormElement,
    fieldset: HTMLFieldSetElement,
    cadastrar: HTMLButtonElement,
    il02: HTMLImageElement
}

const elementos = { ...campos, ...controles }
type campo = keyof typeof campos

export type ModeloCadastro = Record<campo, string>
export type ErroCadastro = Partial<Record<campo, string[]>>

export type PedidoCadastro = {
    modeloCadastro: ModeloCadastro
}

class Cadastro extends ManipuladorPagina<typeof elementos> {

    constructor(
        dialogo: Dialogo,
        private readonly mensagemErro: MensagemErro
    ) {
        super(dialogo, elementos)
        this.definirComportamento()
    }

    private get cadastro(): ModeloCadastro {
        return {
            nomeUsuario: this.elementos.nomeUsuario.value,
            senha: this.elementos.senha.value,
            confirmacaoSenha: this.elementos.confirmacaoSenha.value
        }
    }

    public definirComportamento(): void {
        this.elementos.cadastrar.disabled = true

        this.elementos.form.addEventListener("submit", async (ev) => {
            ev.preventDefault()
            if (!this.elementos.cadastrar.disabled) {
                const cadastroValido = await this.realizarValidacao()
                if (!cadastroValido) {
                    return
                }

                await this.realizarCadastro()
            }
        })

        this.elementos.nomeUsuario.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("nomeUsuario")
        })

        this.elementos.senha.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("senha")
            this.mensagemErro.removerErroCampo("confirmacaoSenha")
        })

        this.elementos.confirmacaoSenha.addEventListener("input", () => {
            this.atualizarEstadoBotaoCadastrar()
            this.mensagemErro.removerErroCampo("confirmacaoSenha")
        })
    }

    private atualizarEstadoBotaoCadastrar(): void {
        const { nomeUsuario, senha, confirmacaoSenha } = this.cadastro
        this.elementos.cadastrar.disabled = this.elementos.fieldset.disabled || !nomeUsuario || !senha || !confirmacaoSenha
    }

    public async aguardarImagem() {
        await this.elementos.il02.decode()
    }

    private async realizarValidacao(): Promise<boolean> {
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
        if (this.elementos.fieldset.disabled) return

        const pedido: PedidoCadastro = { modeloCadastro: this.cadastro }
        this.elementos.form.inert = true
        this.elementos.fieldset.disabled = true
        this.atualizarEstadoBotaoCadastrar()

        await this.requisicao(Rotas.apiCadastro, "POST", pedido)
            .sucesso(() => this.cadastroSucesso())
            .erro([httpStatus.requisicaoInvalida], erro => {
                this.mensagemErro.incluirErrosCampo(erro.details)
            })
            .encerramento(() => {
                this.elementos.fieldset.disabled = false
                this.elementos.form.inert = false
                this.atualizarEstadoBotaoCadastrar()
            })
            .executar()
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
}

await iniciarPagina(async () => {
    await validarSessaoCliente("livre")

    const [_cabecalho, dialogo, _senha, mensagemErro] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirSenha(),
        incluirMensagemErro()
    ])

    const pagina = new Cadastro(dialogo, mensagemErro)
    await pagina.aguardarImagem()

}, Rotas.cadastro, () => {
    document.getElementById("nomeUsuario")?.focus()
})
