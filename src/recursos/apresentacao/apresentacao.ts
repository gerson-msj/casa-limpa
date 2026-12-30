import { iniciarPagina } from "../../componentes/carga"
import { Rotas } from "../../rotas"
import ManipuladorPagina from "../manipulador-pagina"

const tipos = {
    cadastrar: HTMLButtonElement,
    entrar: HTMLButtonElement,
    il01: HTMLImageElement
}

class Apresentacao extends ManipuladorPagina<typeof tipos> {

    constructor() {
        super(tipos)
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
    async () => {
        const apresentacao = new Apresentacao()
        await apresentacao.aguardarImagens()
    },
    "/"
)



