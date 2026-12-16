import { incluirCabecalho } from "../../componentes/cabecalho";

await incluirCabecalho()

/** Diálogo */





const dialog = document.querySelector<HTMLDialogElement>(".dialogo")!

const abrir = document.querySelector<HTMLButtonElement>("#abrir")!

abrir.onclick = () => {
    dialog.returnValue = "backdrop"
    dialog.showModal()
}


dialog.closedBy = "any"
dialog.classList.add("backdrop-clicavel")

dialog.returnValue = "cancel"
dialog.showModal()

//dialogo.close("Ok")
dialog.addEventListener("close", ev => {
    abrir.innerText = dialog.returnValue
})