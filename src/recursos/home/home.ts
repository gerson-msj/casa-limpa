import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { fetchAutenticadoJson } from "../../servicos/http.client.service"
import { httpStatus } from "../../servicos/http.status"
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
    incluir: HTMLButtonElement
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

/** Tipos literais correspondentes aos identificadores dos controles. */
type controleInclusao = keyof typeof tiposControlesInclusao

/** União dos identificadores dos campos e controles. */
type elementoInclusao = campoInclusao | controleInclusao

/**
 * Mapeia os identificadores dos elementos aos respectivos tipos de instância HTML.
 *
 * Operações realizadas:
 * - [K in elemento]: define uma propriedade para cada identificador de elemento.
 * - typeof tiposElementos: obtém o tipo do objeto que contém os construtores.
 * - (typeof tiposElementos)[K]: obtém o tipo do construtor associado à chave K.
 * - InstanceType: extrai o tipo da instância desse construtor.
 *
 * Exemplo para K = "nomeItem":
 * (typeof tiposElementos)["nomeItem"] → typeof HTMLInputElement
 * InstanceType<typeof HTMLInputElement> → HTMLInputElement
 *
 * Resultado: nomeItem: HTMLInputElement
 */
type ElementosInclusao = {
    [K in elementoInclusao]: InstanceType<(typeof tiposInclusao)[K]>
}

export type ModeloInclusaoItem = Record<campoInclusao, string>
export type PedidoInclusaoItem = {
    modelo: ModeloInclusaoItem
}

class Inclusao extends ManipuladorPagina<typeof tiposInclusao> {
    constructor() {
        super(tiposInclusao);

        this.elementos.exibirIncluirItem.addEventListener("click", () => this.exibirInclusao())
        this.elementos.formIncluir.addEventListener("reset", () => this.alternarExibicao())
        this.elementos.formIncluir.addEventListener("submit", (event) => this.incluir(event))
        this.elementos.nome.addEventListener("input", () => this.permitirIncluir())
    }

    private exibirInclusao() {
        this.alternarExibicao()
        this.permitirIncluir()
        this.elementos.nome.focus()
    }

    private alternarExibicao() {
        this.elementos.containerExibirIncluirItem.hidden = !this.elementos.containerExibirIncluirItem.hidden
        this.elementos.formIncluir.hidden = !this.elementos.formIncluir.hidden
    }

    private permitirIncluir() {
        this.elementos.incluir.disabled = this.elementos.nome.value.trim() === ""
    }

    private async incluir(event: SubmitEvent) {
        event.preventDefault()
        try {
            const resposta = await fetchAutenticadoJson<PedidoInclusaoItem>(Rotas.apiItem, { modelo: { nome: this.elementos.nome.value } })
            if(resposta.ok){
                /**
                 * Alternar exibição
                 * Atualizar a lista
                 */
            } else if(resposta.status === httpStatus.requisicaoInvalida || resposta.status === httpStatus.conflito) {
                /**
                 * Apresentar erro
                 */
            } else if (resposta.status === httpStatus.erroInterno) {
                /**
                 * Popup de nova tentativa e mensagem do servidor
                 */
            } else if (resposta.status === httpStatus.naoAutenticado){
                /**
                 * Popup com mensagem de erro.
                 */
            } else {
                
            }
        } catch (error) {

        }
    }
}

// Home

const tipos = {
    il07: HTMLImageElement
}

// type Elementos = {
//     [k in keyof typeof tipos]: InstanceType<(typeof tipos)[k]>
// }

class Home extends ManipuladorPagina<typeof tipos> {

    private dialogo: Dialogo
    private inclusao: Inclusao

    constructor(dialogo: Dialogo) {
        super(tipos)
        this.dialogo = dialogo
        this.inclusao = new Inclusao()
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

