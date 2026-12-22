import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { Dialogo, incluirDialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { validarSessaoCliente } from "../sessao/sessao.client.service"


class Home {
    
    private dialogo: Dialogo

    private exibirIncluir!: HTMLButtonElement
    private botoesExibirIncluir!: HTMLDivElement
    private formIncluir!: HTMLFormElement
    private il07!: HTMLImageElement

    constructor(dialogo: Dialogo) {
        this.dialogo = dialogo
        this.exibirIncluir = document.querySelector("#exibirIncluir")!
        this.botoesExibirIncluir = document.querySelector(".container-exibir-incluir")!
        this.formIncluir = document.querySelector("#formIncluir")!
        this.il07 = document.querySelector("#il07")!

        this.exibirIncluir.addEventListener("click", () => {
            this.botoesExibirIncluir.hidden = !this.botoesExibirIncluir.hidden
            this.formIncluir.hidden = !this.formIncluir.hidden

        })

        this.formIncluir.addEventListener("reset", (event) => {
            event.preventDefault()
            this.botoesExibirIncluir.hidden = !this.botoesExibirIncluir.hidden
            this.formIncluir.hidden = !this.formIncluir.hidden
        })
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

