import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import type { ModeloItem, RespostaListarItens } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement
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
        

        // Obter Itens
        this.itens = []
        await this.requisicao<RespostaListarItens>(Rotas.apiItem, "GET")
            .sucesso((resposta) => {
                this.itens = resposta?.itens ?? []
            })
            .encerramento(() => {
                // Apresentar
            })
            .executar()
    }

    public async apresentarItens() {
        if(this.itens.length === 0){
            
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

