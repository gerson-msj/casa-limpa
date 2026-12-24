import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import type { RespostaListarItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement,
    simular: HTMLButtonElement,
    ilustracao: HTMLDivElement,
    convite: HTMLDivElement,
    listagem: HTMLDivElement,
    inclusao: HTMLDivElement
}

class Home extends ManipuladorPagina<typeof tipos> {
    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        new HomeInclusao(this.dialogo)
            .aoIncluir(() => this.consultarItens())

        this.elementos.simular.addEventListener("click", () => {
            this.elementos.ilustracao.hidden = !this.elementos.ilustracao.hidden
            this.elementos.convite.hidden = !this.elementos.convite.hidden
            this.elementos.listagem.hidden = !this.elementos.listagem.hidden
        })
    }

    public aguardarImagens() {
        return this.elementos.il07.decode()
    }

    public async consultarItens() {
        await this.requisicao<RespostaListarItens>(Rotas.apiItem, "GET")
            .sucesso((resposta) => {
                console.log("Resposta: ", resposta?.itens)
            })
            .executar()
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

