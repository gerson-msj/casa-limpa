import { incluirCabecalho } from "../../componentes/cabecalho";

await incluirCabecalho()

/** Diálogo */





const dialog = document.querySelector<HTMLDialogElement>(".dialogo")!

document.querySelector<HTMLButtonElement>("#abrir")!.onclick = () => dialog.showModal()

dialog.showModal()

//await new Promise(r => setTimeout(r, 1000))

//dialogo.close("Ok")
dialog.addEventListener("close", ev => {
    console.log(dialog.closedBy)
})