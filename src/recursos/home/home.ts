import { iniciarPagina } from "../../componentes/carga"
import { parametrizarRota, Rotas } from "../../rotas"
import type { ItemEstado, ModeloObterItens, RespostaListarItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement,
    ilustracao: HTMLDivElement,
    convite: HTMLDivElement,
    listagem: HTMLDivElement,
    inclusao: HTMLDivElement,
    templateCardItem: HTMLTemplateElement,
    blocoIl04: HTMLDivElement
}

class Home extends ManipuladorPagina<typeof tipos> {

    /** Pode se tornar desnecessário. */
    private itens: ModeloObterItens[] = []

    private cardItens!: cardItens

    constructor() {
        super(tipos)
        this.elementos.cabecalho.permitirSaida(this.elementos.dialogo)
        new HomeInclusao()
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
        const { ilustracao, convite, listagem, blocoIl04 } = this.elementos
        const possuiItens = this.itens.length !== 0
        ilustracao.hidden = possuiItens
        convite.hidden = possuiItens
        listagem.hidden = !possuiItens
        blocoIl04.hidden = !possuiItens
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

    public definirItens(itens: ModeloObterItens[]) {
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
    private ultimaLimpeza: HTMLDivElement
    private ultimaLimpezaTexto: HTMLParagraphElement
    private proximaLimpeza: HTMLDivElement
    private proximaLimpezaTexto: HTMLParagraphElement


    private get estados(): Record<ItemEstado, { icone: string, texto: string }> {
        return {
            "semRegistros": { icone: "sem-registros", texto: "Sem registros" },
            "conhecendoRitmo": { icone: "conhecendo-o-ritmo", texto: "Conhecendo o ritmo" },
            "limpo": { icone: "limpeza-recente", texto: "Limpeza recente" },
            "normal": { icone: "no-ritmo-habitual", texto: "No ritmo habitual" },
            "proximoDeUmaLimpeza": { icone: "limpeza-em-breve", texto: "Limpeza em breve" },
            "limpezaSugerida": { icone: "limpeza-sugerida", texto: "Limpeza sugerida" }
        }
    }

    constructor(
        templateCardItem: HTMLTemplateElement,
        public readonly item: ModeloObterItens
    ) {
        const fragmento = templateCardItem.content.cloneNode(true) as DocumentFragment
        this.elemento = fragmento.querySelector("article")!
        this.titulo = this.elemento.querySelector('[data-item="titulo"]')!
        this.gerenciar = this.elemento.querySelector('[data-item="gerenciar"]')!
        this.estadoIcone = this.elemento.querySelector('[data-item="estadoIcone"]')!
        this.estadoTexto = this.elemento.querySelector('[data-item="estadoTexto"]')!
        this.ultimaLimpeza = this.elemento.querySelector('[data-item="ultimaLimpeza"]')!
        this.ultimaLimpezaTexto = this.elemento.querySelector('[data-item="ultimaLimpezaTexto"]')!
        this.proximaLimpeza = this.elemento.querySelector('[data-item="proximaLimpeza"]')!
        this.proximaLimpezaTexto = this.elemento.querySelector('[data-item="proximaLimpezaTexto"]')!

        this.configurarElemento()
    }

    private configurarElemento() {
        this.titulo.replaceChildren(this.item.nome)

        this.estadoIcone.classList.add(this.estados[this.item.estado].icone)
        this.estadoTexto.replaceChildren(this.estados[this.item.estado].texto)

        this.configurarDetalhe(this.ultimaLimpeza, this.ultimaLimpezaTexto, this.item.ultimaLimpeza)
        this.configurarDetalhe(this.proximaLimpeza, this.proximaLimpezaTexto, this.item.proximaLimpeza)

        this.elemento.onclick = () => {
            window.location.href = parametrizarRota(Rotas.limpeza, { idItem: this.item.id })
        }
    }

    private configurarDetalhe(bloco: HTMLDivElement, paragrafo: HTMLParagraphElement, texto: string | undefined) {
        bloco.hidden = !texto
        paragrafo.textContent = texto ?? ""
    }

}

await iniciarPagina(
    "restrita",
    async () => {
        const home = new Home()
        await home.aguardarImagens()
        await home.consultarItens()
    },
    Rotas.home
)

