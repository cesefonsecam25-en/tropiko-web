
document.addEventListener("DOMContentLoaded", () => {
 
    // ===== Menú de hamburguesa =====
    const hmbButton = document.querySelector(".hmb-button");
    const navNode = document.querySelector("header nav");
 
    if (hmbButton && navNode) {
        hmbButton.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            navNode.classList.toggle("hidden");
        });
    }
 
    // ===== Esconder la pantalla de carga a los 0.5 segundos =====
    const loader = document.querySelector(".loader");
    if (loader) {
        setTimeout(() => {
            loader.classList.add("hidden");
        }, 500);
    }
 
    // ===== Configurador de soda (solo en la página que lo tiene) =====
    const configurador = document.getElementById("configuradorSoda");
    if (!configurador) return;
 
    let saborSeleccionado = "Manzana verde";
    let tamanoSeleccionado = "16 oz";
    let precioBase = 60;
    const extrasSeleccionados = new Map();
 
    const chipsSabor = configurador.querySelectorAll("[data-tipo='sabor']");
    const chipsExtra = configurador.querySelectorAll("[data-tipo='extra']");
    const btnsTamano = configurador.querySelectorAll("[data-tipo='tamano']");
    const textoResumen = document.getElementById("resumenSeleccion");
    const totalResumen = document.getElementById("totalSeleccion");
    const btnContinuar = document.getElementById("btnContinuarPedido");
 
    function actualizarResumen() {
        let extraTotal = 0;
        const listaExtras = [];
        extrasSeleccionados.forEach((precio, nombre) => {
            extraTotal += precio;
            listaExtras.push(nombre);
        });
 
        const total = precioBase + extraTotal;
        const textoExtras = listaExtras.length > 0 ? ` + ${listaExtras.join(" y ")}` : " (sin extras)";
        if (textoResumen) {
            textoResumen.textContent = `${saborSeleccionado} • ${tamanoSeleccionado}${textoExtras}`;
        }
        if (totalResumen) {
            totalResumen.textContent = `L${total.toFixed(2)}`;
        }
        if (btnContinuar) {
            const params = new URLSearchParams({
                sabor: saborSeleccionado,
                tamano: tamanoSeleccionado,
                extras: listaExtras.join(", ")
            });
            btnContinuar.href = `donaciones.html?${params.toString()}`;
        }
    }
 
    chipsSabor.forEach((chip) => {
        chip.addEventListener("click", () => {
            chipsSabor.forEach((c) => c.classList.remove("selected"));
            chip.classList.add("selected");
            saborSeleccionado = chip.dataset.valor;
            actualizarResumen();
        });
    });
 
    chipsExtra.forEach((chip) => {
        chip.addEventListener("click", () => {
            const nombre = chip.dataset.valor;
            const precio = Number(chip.dataset.precio);
            if (chip.classList.contains("selected")) {
                chip.classList.remove("selected");
                extrasSeleccionados.delete(nombre);
            } else {
                chip.classList.add("selected");
                extrasSeleccionados.set(nombre, precio);
            }
            actualizarResumen();
        });
    });
 
    btnsTamano.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            btnsTamano.forEach((b) => {
                const body = b.closest(".card").querySelector("[data-role='card-body']");
                if (body) body.classList.remove("suggested");
            });
            const cardBody = btn.closest(".card").querySelector("[data-role='card-body']");
            if (cardBody) cardBody.classList.add("suggested");
 
            tamanoSeleccionado = btn.dataset.valor;
            precioBase = Number(btn.dataset.precio);
            actualizarResumen();
        });
    });
 
    actualizarResumen();
});