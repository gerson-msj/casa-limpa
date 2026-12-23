import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"
import { HomeInclusao } from "./home.inclusao"


const tipos = {
    il07: HTMLImageElement
}

class Home extends ManipuladorPagina<typeof tipos> {
    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        new HomeInclusao(this.dialogo)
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

