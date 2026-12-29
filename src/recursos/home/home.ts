import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { parametrizarRota, Rotas } from "../../rotas"
import type { ModeloItem, RespostaListarItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement,
    ilustracao: HTMLDivElement,
    convite: HTMLDivElement,
    listagem: HTMLDivElement,
    inclusao: HTMLDivElement,
    templateCardItem: HTMLTemplateElement
}

class Home extends ManipuladorPagina<typeof tipos> {

    /** Pode se tornar desnecessário. */
    private itens: ModeloItem[] = []

    private cardItens!: cardItens

    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        new HomeInclusao(this.dialogo)
            .aoIncluir(() => this.consultarItens())
        this.cardItens = new cardItens(this.elementos.templateCardItem, this.elementos.listagem);
    }

    public aguardarImagens() {
        return this.elementos.il07.decode()
    }

    public async consultarItens() {
        await this.requisicao<RespostaListarItens>(Rotas.apiItem)
            .sucesso((resposta) => {
                this.itens = resposta?.itens ?? []
                this.cardItens.definirItens(resposta?.itens ?? [])
            })
            .encerramento(() => {
                this.definirApresentacao()
            })
            .executar()
    }

    private definirApresentacao() {
        const { ilustracao, convite, listagem } = this.elementos
        const possuiItens = this.itens.length !== 0
        ilustracao.hidden = possuiItens
        convite.hidden = possuiItens
        listagem.hidden = !possuiItens
    }
}

class cardItens {

    private cards: CardItem[] = []

    constructor(
        private readonly templateCardItem: HTMLTemplateElement,
        private readonly listagem: HTMLDivElement
    ) {
        this.listagem.replaceChildren()
    }

    public definirItens(itens: ModeloItem[]) {
        this.cards = itens.map(item => new CardItem(this.templateCardItem, item))
        this.apresentarItens()
    }

    public apresentarItens() {
        this.listagem.replaceChildren(...this.cards.map(card => card.elemento))
    }
}

class CardItem {

    public readonly elemento: HTMLElement
    private titulo: HTMLHeadingElement
    private gerenciar: HTMLButtonElement
    private estadoIcone: HTMLSpanElement
    private estadoTexto: HTMLSpanElement

    constructor(
        templateCardItem: HTMLTemplateElement,
        public readonly item: ModeloItem
    ) {
        const fragmento = templateCardItem.content.cloneNode(true) as DocumentFragment
        this.elemento = fragmento.querySelector("article")!
        this.titulo = this.elemento.querySelector('[data-item="titulo"]')!
        this.gerenciar = this.elemento.querySelector('[data-item="gerenciar"]')!
        this.estadoIcone = this.elemento.querySelector('[data-item="estadoIcone"]')!
        this.estadoTexto = this.elemento.querySelector('[data-item="estadoTexto"]')!

        this.configurarElemento()
    }

    private configurarElemento() {
        this.titulo.replaceChildren(this.item.nome)
        this.estadoTexto.replaceChildren("Sem registros")
        this.elemento.onclick = () => {
            window.location.href = parametrizarRota(Rotas.limpeza, { idItem: this.item.id })
        }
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
    await home.consultarItens()

}, Rotas.home)

