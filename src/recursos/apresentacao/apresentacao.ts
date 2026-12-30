import { iniciarPagina } from "../../componentes/carga"
import type { Dialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import ManipuladorPagina from "../manipulador-pagina"

const tipos = {
    cadastrar: HTMLButtonElement,
    entrar: HTMLButtonElement,
    il01: HTMLImageElement
}

class Apresentacao extends ManipuladorPagina<typeof tipos> {

    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
        this.definirComportamento()
    }

    private definirComportamento(): void {
        this.elementos.cadastrar.onclick = () => window.location.assign(Rotas.cadastro)
        this.elementos.entrar.onclick = () => window.location.assign(Rotas.entrada)
    }

    public async aguardarImagens(): Promise<void> {
        await this.elementos.il01.decode()
    }
}

await iniciarPagina(
    "livre",
    async (_cabecalho, dialogo) => {
        const apresentacao = new Apresentacao(dialogo)
        await apresentacao.aguardarImagens()
    },
    "/"
)



