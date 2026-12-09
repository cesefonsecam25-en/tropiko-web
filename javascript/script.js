document.addEventListener("DOMContentLoaded", () => {
    const loader = document.querySelector(".loader");
    if (loader) {
        setTimeout(() => {
            loader.classList.add("hidden");
        }, 300);
    }

    const hmbButton = document.querySelector(".hmb-button");
    const navNode = document.querySelector("header nav");

    if (hmbButton && navNode) {
        hmbButton.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            navNode.classList.toggle("hidden");
        });
    }

    const selectSabor = document.getElementById("cmbSabor");
    const selectTamano = document.getElementById("cmbTamano");
    if (selectSabor && selectTamano) {
        const urlParams = new URLSearchParams(window.location.search);
        const saborUrl = urlParams.get("sabor");
        const tamanoUrl = urlParams.get("tamano");
        const extrasUrl = urlParams.get("extras");

        if (saborUrl) selectSabor.value = saborUrl;
        if (tamanoUrl) selectTamano.value = tamanoUrl;
        if (extrasUrl) {
            const lista = extrasUrl.split(",").map((item) => item.trim());
            const checkboxes = document.querySelectorAll("fieldset input[type='checkbox']");
            checkboxes.forEach((chk) => {
                if (lista.includes(chk.value)) {
                    chk.checked = true;
                }
            });
        }
    }

    const configurador = document.getElementById("configuradorSoda");
    if (!configurador) return;

    let saborSeleccionado = "Verde boom";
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
            btnContinuar.href = `pedidos.html?${params.toString()}`;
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