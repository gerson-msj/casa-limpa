import { incluirCabecalho } from "../../componentes/cabecalho";
import { iniciarPagina } from "../../componentes/carga";
import { validarSessaoCliente } from "../sessao/sessao.client.service";
import ApresentacaoPagina from "./apresentacao.pagina";

await iniciarPagina(async () => {
    await validarSessaoCliente("livre")
    await incluirCabecalho()
    const pagina = new ApresentacaoPagina()
    await pagina.aguardarImagens()
}, "/")



