import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { incluirMensagemErro, MensagemErro } from "../../componentes/mensagem-erro"
import { incluirSenha, Senha } from "../../componentes/senha"
import { Rotas } from "../../rotas"
import ManipuladorPagina from "../manipulador-pagina"
import { httpStatus } from "../../servicos/http.contracts"
import { validarSessaoCliente } from "../sessao/sessao.client.service"

const campos = {
    nomeUsuario: HTMLInputElement,
    senha: Senha
}

const controles = {
    form: HTMLFormElement,
    fieldset: HTMLFieldSetElement,
    entrar: HTMLButtonElement,
    il03: HTMLImageElement
}

const elementos = { ...campos, ...controles }
type campo = keyof typeof campos
const nomesCampos = Object.keys(campos) as campo[]

export type ModeloEntrada = Record<campo, string>
export type PedidoEntrada = { modelo: ModeloEntrada }

class Entrada extends ManipuladorPagina<typeof elementos> {
    constructor(
        dialogo: Dialogo,
        private readonly mensagemErro: MensagemErro
    ) {
        super(dialogo, elementos)
        const { form } = this.elementos
        this.atualizarEstadoBotaoEntrar()

        form.addEventListener("submit", ev => this.realizarEntrada(ev))
        const aoEditar = () => {
            this.atualizarEstadoBotaoEntrar()
            this.mensagemErro.removerErros()
        }
        for (const nome of nomesCampos) {
            this.elementos[nome].addEventListener("input", aoEditar)
        }
    }

    private get modelo(): ModeloEntrada {
        return Object.fromEntries(
            nomesCampos.map(nome => [nome, this.elementos[nome].value])
        ) as ModeloEntrada
    }

    private atualizarEstadoBotaoEntrar(): void {
        const { entrar, fieldset } = this.elementos
        entrar.disabled = fieldset.disabled || nomesCampos.some(nome => !this.elementos[nome].value)
    }

    public aguardarImagem() {
        return this.elementos.il03.decode()
    }

    private async realizarEntrada(ev: SubmitEvent): Promise<void> {
        ev.preventDefault()
        const { entrar, fieldset, form } = this.elementos
        if (entrar.disabled || fieldset.disabled) return

        const pedido: PedidoEntrada = { modelo: this.modelo }

        this.mensagemErro.removerErros()
        form.inert = true
        fieldset.disabled = true
        this.atualizarEstadoBotaoEntrar()

        await this.requisicao(Rotas.apiEntrada, {}, "POST", pedido)
            .sucesso(() => window.location.replace(Rotas.home))
            .erro([httpStatus.requisicaoInvalida], erro => {
                this.mensagemErro.incluirErroMensagem(erro.message)
            })
            .encerramento(() => {
                fieldset.disabled = false
                form.inert = false
                this.atualizarEstadoBotaoEntrar()
            })
            .executar()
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

    const pagina = new Entrada(dialogo, mensagemErro)
    await pagina.aguardarImagem()

}, Rotas.entrada, () => {
    document.getElementById("nomeUsuario")?.focus()
})

