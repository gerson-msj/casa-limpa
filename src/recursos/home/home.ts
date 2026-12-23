import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { httpStatus } from "../../servicos/http.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"

/** Home - Incluir */

/**
 * Referências aos construtores de cada campo.
 *
 * Chave: identificador do campo
 * Valor: construtor correspondente ao tipo HTML esperado do campo
 */
const tiposCamposInclusao = {
    nome: HTMLInputElement
}

/**
 * Referências aos construtores de cada controle.
 *
 * Chave: identificador do controle
 * Valor: construtor correspondente ao tipo HTML esperado do controle
 */
const tiposControlesInclusao = {
    containerExibirIncluirItem: HTMLDivElement,
    exibirIncluirItem: HTMLButtonElement,
    formIncluir: HTMLFormElement,
    fieldsetIncluir: HTMLFieldSetElement,
    incluir: HTMLButtonElement,
    erroIncluir: HTMLSpanElement
}

/**
 * Referências aos construtores de cada elemento (combinação de campos e controles).
 *
 * Chave: identificador do elemento
 * Valor: construtor correspondente ao tipo HTML esperado do elemento
 */
const tiposInclusao = { ...tiposCamposInclusao, ...tiposControlesInclusao }

/** 
 * Tipos literais correspondentes aos identificadores dos campos. 
 * 
 * typeof obtem o tipo do objeto
 * keyof obbtem o nome da propriedade do tipo
 * 
 * Isto forma a relação de literais: "a" | "b" | "c"...
 */
type campoInclusao = keyof typeof tiposCamposInclusao

export type ModeloInclusaoItem = Record<campoInclusao, string>
export type PedidoInclusaoItem = {
    modelo: ModeloInclusaoItem
}

class Inclusao extends ManipuladorPagina<typeof tiposInclusao> {
    constructor(dialogo: Dialogo) {
        super(dialogo, tiposInclusao)

        this.elementos.exibirIncluirItem.addEventListener("click", () => this.alternarExibicao())
        this.elementos.formIncluir.addEventListener("reset", () => this.formReset())
        this.elementos.formIncluir.addEventListener("submit", (event) => this.incluir(event))
        this.elementos.nome.addEventListener("input", () => this.inputNome())
    }

    private alternarExibicao() {
        const { containerExibirIncluirItem, formIncluir, exibirIncluirItem, nome } = this.elementos
        containerExibirIncluirItem.hidden = !containerExibirIncluirItem.hidden
        formIncluir.hidden = !formIncluir.hidden
        if (formIncluir.hidden) {
            exibirIncluirItem.focus()
        } else {
            nome.focus()
            this.permitirIncluir()
        }
    }

    private inputNome() {
        this.permitirIncluir()
        this.limparErro()
    }

    private formReset() {
        this.alternarExibicao()
        this.limparErro()
    }

    private limparErro() {
        const { nome, erroIncluir } = this.elementos
        erroIncluir.replaceChildren()
        erroIncluir.hidden = true
        nome.ariaInvalid = "false"
    }

    private bloquearForm(bloqueio: boolean) {
        const { fieldsetIncluir, formIncluir } = this.elementos
        fieldsetIncluir.disabled = bloqueio
        formIncluir.inert = bloqueio
    }

    private permitirIncluir() {
        this.elementos.incluir.disabled = this.elementos.nome.value.trim() === ""
    }

    private async incluir(event: SubmitEvent) {
        event.preventDefault()
        const { nome, fieldsetIncluir, formIncluir, erroIncluir } = this.elementos
        if (fieldsetIncluir.disabled || nome.value.trim() === "") return

        const pedido: PedidoInclusaoItem = { modelo: { nome: nome.value } }
        this.bloquearForm(true)
        let focarNome = false

        await this.requisicao(Rotas.apiItem, "POST", pedido)
            .sucesso(() => {
                formIncluir.reset()
                // atualizar a lista
            })
            .erro([httpStatus.requisicaoInvalida, httpStatus.conflito], (erro) => {
                erroIncluir.innerText = `- ${erro.message}`
                erroIncluir.hidden = false
                nome.ariaInvalid = "true"
                focarNome = true
            })
            .encerramento(() => {
                this.bloquearForm(false)
                if (focarNome) {
                    nome.focus()
                }
            })
            .executar()

    }
}

// Home

const tipos = {
    il07: HTMLImageElement
}

class Home extends ManipuladorPagina<typeof tipos> {
    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        new Inclusao(this.dialogo)
    }
    public aguardarImagens() {
        return this.elementos.il07.decode()
    }
}

await iniciarPagina(async () => {
    await validarSessaoCliente("restrita")

    const [cabecalho, dialogo] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo()
    ])

    cabecalho.permitirSaida(dialogo)
    const home = new Home(dialogo)
    await home.aguardarImagens()

}, Rotas.home)

