import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { incluirMensagemErro, MensagemErro } from "../../componentes/mensagem-erro"
import { incluirSenha, Senha } from "../../componentes/senha"
import { Rotas } from "../../rotas"
import { headersJson } from "../../servicos/http.client.service"
import { httpStatus } from "../../servicos/http.status"
import { validarSessaoCliente } from "../sessao/sessao.client.service"

const ids = ["nomeUsuario", "senha"] as const
type campo = (typeof ids)[number]
const campos = Object.fromEntries(ids.map(id => [id, id])) as { [c in campo]: c }
export type ModeloEntrada = Record<campo, string>
export type PedidoEntrada = { modelo: ModeloEntrada }
export type RespostaEntrada = { erro?: string }

class Pagina {

    private dialogo: Dialogo
    private senha: Senha
    private mensagemErro: MensagemErro

    private form!: HTMLFormElement
    private fieldset!: HTMLFieldSetElement
    private nomeUsuario!: HTMLInputElement
    private entrar!: HTMLButtonElement

    private il03!: HTMLImageElement

    private get modelo(): ModeloEntrada {
        return {
            nomeUsuario: this.nomeUsuario.value,
            senha: this.senha.value
        }
    }

    constructor(
        dialogo: Dialogo,
        senha: Senha,
        mensagemErro: MensagemErro
    ) {
        this.dialogo = dialogo
        this.senha = senha
        this.mensagemErro = mensagemErro

        this.form = document.querySelector("form")!
        this.fieldset = this.form.querySelector("fieldset")!
        this.nomeUsuario = document.querySelector(`#${campos.nomeUsuario}`)!
        this.entrar = document.querySelector("#entrar")!
        this.il03 = document.querySelector("#il-03")!

        this.definirComportamento()
    }

    private definirComportamento() {
        this.entrar.disabled = true

        this.form.addEventListener("submit", (ev) => {
            this.enviarForm(ev)
        })

        this.nomeUsuario.addEventListener("input", () => {
            this.visibilidadeEntrar()
            this.mensagemErro.removerErros()
        })

        this.senha.addEventListener("input", () => {
            this.visibilidadeEntrar()
            this.mensagemErro.removerErros()
        })
    }

    private async enviarForm(ev: SubmitEvent) {
        ev.preventDefault()
        if (!this.entrar.disabled && !this.fieldset.disabled) {
            this.form.inert = true
            this.fieldset.disabled = true
            try {
                this.visibilidadeEntrar()
                this.mensagemErro.removerErros()
                await this.realizarEntrada()
            } finally {
                this.fieldset.disabled = false
                this.form.inert = false
                this.visibilidadeEntrar()
            }
        }
    }

    private visibilidadeEntrar() {
        this.entrar.disabled = this.fieldset.disabled
            || !this.nomeUsuario.value
            || !this.senha.value
    }

    public async aguardarImagem() {
        await this.il03.decode()
    }

    private async realizarEntrada() {
        try {
            const pedido: PedidoEntrada = { modelo: this.modelo }
            const resposta = await fetch(Rotas.apiEntrada, {
                method: "POST",
                headers: headersJson,
                body: JSON.stringify(pedido)
            })

            if (resposta.status == httpStatus.semConteudo) {
                window.location.replace(Rotas.home)
                return
            }

            if (resposta.status == httpStatus.requisicaoInvalida) {
                const { erro } = await resposta.json() as RespostaEntrada
                this.mensagemErro.incluirErroMensagem(erro)
                return
            }

            throw new Error(`Resposta inesperada na entrada: ${resposta.status}`);
        } catch (error) {
            console.error(error)
            await this.dialogo.exibir({
                mensagem: "Não foi possível confirmar o resultado da operação.",
                ok: "Ok"
            })
        }
    }

}

await iniciarPagina(async () => {
    await validarSessaoCliente("livre")

    const [_cabecalho, dialogo, senha, mensagemErro] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirSenha(),
        incluirMensagemErro()
    ])

    const pagina = new Pagina(dialogo, senha, mensagemErro)

}, Rotas.entrada)

