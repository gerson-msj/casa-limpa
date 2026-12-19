import { incluirCabecalho } from "../../componentes/cabecalho";
import { iniciarPagina } from "../../componentes/carga";
import { validarSessao } from "../sessao/sessao.service";
import ApresentacaoPagina from "./apresentacao.pagina";

await iniciarPagina(async () => {
    await validarSessao("livre")
    await incluirCabecalho()
    const pagina = new ApresentacaoPagina()
    await pagina.aguardarImagens()
}, "/")



