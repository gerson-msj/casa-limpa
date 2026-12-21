import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { validarSessaoCliente } from "../sessao/sessao.client.service"


class Home {
    
    private dialogo: Dialogo

    private il07!: HTMLImageElement

    constructor(dialogo: Dialogo) {
        this.dialogo = dialogo
        this.il07 = document.querySelector("#il07")!
    }

    public aguardarImagens(): Promise<void> {
        return this.il07.decode()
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

