import { incluirCabecalho } from "../../componentes/cabecalho";
import { iniciarPagina } from "../../componentes/carga";
import { incluirDialogo } from "../../componentes/dialogo";
import { incluirMensagemErro } from "../../componentes/mensagem-erro";
import { incluirSenha } from "../../componentes/senha";
import { validarSessaoCliente } from "../sessao/sessao.client.service";
import CadastroPagina from "./cadastro.pagina";

await iniciarPagina(async () => {
    await validarSessaoCliente("livre")

    const [_cabecalho, dialogo, senha, mensagemErro] = await Promise.all([
        incluirCabecalho(),
        incluirDialogo(),
        incluirSenha(),
        incluirMensagemErro()
    ])

    const pagina = new CadastroPagina(dialogo, senha, mensagemErro)
    await pagina.aguardarImagem()

}, "/cadastro")
