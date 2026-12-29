import { incluirCabecalho } from "../../componentes/cabecalho"
import { iniciarPagina } from "../../componentes/carga"
import { incluirDialogo } from "../../componentes/dialogo"
import type { Dialogo } from "../../componentes/dialogo"
import { Rotas } from "../../rotas"
import { httpStatus } from "../../servicos/http.contracts"
import type { ModeloItem } from "../item/item.contracts"
import ManipuladorPagina from "../manipulador-pagina"
import { validarSessaoCliente } from "../sessao/sessao.client.service"

const tipos = {
    nome: HTMLHeadingElement
}

class Limpeza extends ManipuladorPagina<typeof tipos> {
    constructor(dialogo: Dialogo) {
        super(dialogo, tipos)
    }

    public async consultarItem(): Promise<void> {
        const idItem = window.location.pathname.split("/").at(-1)
        if (!idItem) {
            window.location.replace(Rotas.home)
            return
        }

        await this.requisicao<ModeloItem>(Rotas.apiItemId, { id: idItem })
            .sucesso(item => {
                if (item) {
                    this.elementos.nome.textContent = item.nome
                }
            })
            .erro([httpStatus.naoEncontrado], () => {
                window.location.replace(Rotas.home)
            })
            .executar()
    }
}



await iniciarPagina(async () => {
    await validarSessaoCliente("restrita")

    const [_cabecalho, dialogo] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo()
    ])

    const limpeza = new Limpeza(dialogo)
    await limpeza.consultarItem()
    
}, Rotas.limpeza)
