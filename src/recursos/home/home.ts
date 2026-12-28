import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import type { ModeloItem, RespostaListarItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement,
    ilustracao: HTMLDivElement,
    convite: HTMLDivElement,
    listagem: HTMLDivElement,
    inclusao: HTMLDivElement
}

class Home extends ManipuladorPagina<typeof tipos> {
    
    private itens: ModeloItem[] = []
        
    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        new HomeInclusao(this.dialogo)
            .aoIncluir(() => this.consultarItens())
    }

    public aguardarImagens() {
        return this.elementos.il07.decode()
    }

    public async consultarItens() {
        await this.requisicao<RespostaListarItens>(Rotas.apiItem, "GET")
            .sucesso((resposta) => {
                this.itens = resposta?.itens ?? []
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

