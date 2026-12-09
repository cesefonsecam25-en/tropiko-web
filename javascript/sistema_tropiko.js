const DB_KEY = "tropiko_sistema_db_v1";
const CART_KEY = "tropiko_carrito_v1";

const DEFAULT_DB = {
  empresa: {
    nombre: "Tropiko",
    ubicacion: "Las Colinas, junto a OchoOcho, Tegucigalpa, Honduras",
    rtn: "0801-9026-441289",
    cai: "35A9B2-71C408-E94210-63F801-22D590-1A",
    rangoAutorizado: "000-001-01-00000001 al 000-001-01-00005000",
    fechaLimiteEmision: "2027-06-30"
  },
  sabores: [
    { id: "verde-boom", nombre: "Verde boom", descripcion: "Manzana verde ácida y refrescante", imagen: "imgs/TRO2.jpeg", disponible: true },
    { id: "berry-blush", nombre: "Berry Blush", descripcion: "Fresa natural dulce y vibrante", imagen: "imgs/TRO4.jpeg", disponible: true },
    { id: "mango-loco", nombre: "Mango Loco", descripcion: "Mango maduro tropical intenso", imagen: "imgs/TRO9.jpeg", disponible: true },
    { id: "peach-sunset", nombre: "Peach Sunset", descripcion: "Durazno suave aromático", imagen: "imgs/TRO6.jpeg", disponible: true },
    { id: "purple-waves", nombre: "Purple Waves", descripcion: "Arándano silvestre refrescante", imagen: "imgs/TRO8.jpeg", disponible: true }
  ],
  tamanos: [
    { id: "12oz", nombre: "12 oz", precio: 45 },
    { id: "16oz", nombre: "16 oz", precio: 55 },
    { id: "20oz", nombre: "20 oz", precio: 65 }
  ],
  extras: [
    { id: "gomitas", nombre: "Gomitas", precio: 10 },
    { id: "chamoy", nombre: "Chamoy", precio: 8 },
    { id: "doble-syrup", nombre: "Doble Syrup", precio: 12 },
    { id: "tajin", nombre: "Borde de Tajín", precio: 0 }
  ],
  zonasDelivery: [
    { id: "pickup", nombre: "Recoger en Las Colinas (Junto a OchoOcho)", costo: 0 },
    { id: "colinas", nombre: "Delivery - Las Colinas / Miraflores", costo: 35 },
    { "id": "lomas", "nombre": "Delivery - Lomas del Guijarro / Tepeyac", "costo": 45 },
    { "id": "centro", "nombre": "Delivery - Blvd. Morazán / Los Próceres", "costo": 50 },
    { "id": "otras", "nombre": "Delivery - Otras zonas Tegucigalpa", "costo": 65 }
  ],
  correlativoFactura: 1,
  pedidos: []
};

async function obtenerDB() {
  const guardado = localStorage.getItem(DB_KEY);
  if (guardado) return JSON.parse(guardado);
  try {
    const resp = await fetch("data/tropiko_db.json");
    if (resp.ok) {
      const json = await resp.json();
      const inicial = { ...DEFAULT_DB, ...json, correlativoFactura: 1, pedidos: [] };
      localStorage.setItem(DB_KEY, JSON.stringify(inicial));
      return inicial;
    }
  } catch (e) {}
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
  return DEFAULT_DB;
}

function guardarDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function obtenerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function guardarCarrito(carrito) {
  localStorage.setItem(CART_KEY, JSON.stringify(carrito));
}

function formatoLps(valor) {
  return "L " + Number(valor).toFixed(2);
}

function formatearCorrelativo(num) {
  return "000-001-01-" + String(num).padStart(8, "0");
}

document.addEventListener("DOMContentLoaded", async () => {
  const db = await obtenerDB();

  // 1. LOGICA PARA CATALOGO / ARMADOR MULTI-ITEM (programas.html)
  const contenedorArmador = document.getElementById("armador-tropiko");
  if (contenedorArmador) {
    inicializarArmador(db);
  }

  // 2. LOGICA PARA CHECKOUT, TRACKER, MONITOR BARRA Y FACTURAS (pedidos.html)
  const contenedorPedidos = document.getElementById("sistema-pedidos-tropiko");
  if (contenedorPedidos) {
    inicializarPedidosYFacturacion(db);
  }
});

function inicializarArmador(db) {
  const gridSabores = document.getElementById("lista-sabores-db");
  const gridTamanos = document.getElementById("lista-tamanos-db");
  const gridExtras = document.getElementById("lista-extras-db");
  const resumenPrecio = document.getElementById("precio-unitario-actual");
  const resumenTexto = document.getElementById("detalle-seleccion-actual");
  const btnAgregar = document.getElementById("btn-agregar-carrito");
  const contadorCarrito = document.getElementById("contador-carrito-catalogo");

  let saborSel = db.sabores.find(s => s.disponible) || db.sabores[0];
  let tamanoSel = db.tamanos[1]; // 16 oz por defecto
  let extrasSel = new Map();

  function actualizarContador() {
    const totalItems = obtenerCarrito().reduce((acc, item) => acc + item.cantidad, 0);
    if (contadorCarrito) contadorCarrito.textContent = totalItems;
  }

  function calcularTotalActual() {
    let extrasTotal = 0;
    extrasSel.forEach(ext => { extrasTotal += ext.precio; });
    const total = tamanoSel.precio + extrasTotal;
    resumenPrecio.textContent = formatoLps(total);
    const nombresExtras = extrasSel.size > 0
      ? Array.from(extrasSel.values()).map(e => e.nombre).join(", ")
      : "Sin extras adicionales";
    resumenTexto.textContent = `${saborSel.nombre} (${tamanoSel.nombre}) - ${nombresExtras}`;
    return total;
  }

  // Render Sabores desde JSON
  gridSabores.innerHTML = db.sabores.map(s => `
    <div class="col-12 col-m-4" style="padding: 0.5rem;">
      <article class="opcion-sabor" data-id="${s.id}" style="background: #fff; border-radius: 12px; padding: 0.75rem; border: 2px solid ${s.id === saborSel.id ? 'var(--tropical)' : '#d8c9a8'}; cursor: ${s.disponible ? 'pointer' : 'not-allowed'}; opacity: ${s.disponible ? '1' : '0.55'};">
        <img src="${s.imagen}" alt="${s.nombre}" style="width: 100%; height: 190px; object-fit: cover; border-radius: 8px;" />
        <h3 style="margin-top: 0.6rem;">${s.nombre} ${s.disponible ? '' : '(Agotado)'}</h3>
        <p>${s.descripcion}</p>
      </article>
    </div>
  `).join("");

  // Render Tamanos desde JSON
  gridTamanos.innerHTML = db.tamanos.map(t => `
    <button type="button" class="btn opcion-tamano" data-id="${t.id}" style="margin: 0.3rem; background: ${t.id === tamanoSel.id ? 'var(--tropical)' : '#fff'}; color: ${t.id === tamanoSel.id ? '#fff' : 'var(--tropical)'}; border: 2px solid var(--tropical);">
      ${t.nombre} - ${formatoLps(t.precio)}
    </button>
  `).join("");

  // Render Extras desde JSON
  gridExtras.innerHTML = db.extras.map(e => `
    <button type="button" class="btn opcion-extra" data-id="${e.id}" style="margin: 0.3rem; background: #fff; color: var(--tropical); border: 2px solid var(--tropical);">
      ${e.nombre} (${e.precio === 0 ? 'Gratis' : '+' + formatoLps(e.precio)})
    </button>
  `).join("");

  gridSabores.querySelectorAll(".opcion-sabor").forEach(card => {
    card.addEventListener("click", () => {
      const encontrado = db.sabores.find(s => s.id === card.dataset.id);
      if (!encontrado || !encontrado.disponible) return;
      saborSel = encontrado;
      gridSabores.querySelectorAll(".opcion-sabor").forEach(c => {
        c.style.borderColor = c.dataset.id === saborSel.id ? "var(--tropical)" : "#d8c9a8";
      });
      calcularTotalActual();
    });
  });

  gridTamanos.querySelectorAll(".opcion-tamano").forEach(btn => {
    btn.addEventListener("click", () => {
      tamanoSel = db.tamanos.find(t => t.id === btn.dataset.id);
      gridTamanos.querySelectorAll(".opcion-tamano").forEach(b => {
        const activo = b.dataset.id === tamanoSel.id;
        b.style.background = activo ? "var(--tropical)" : "#fff";
        b.style.color = activo ? "#fff" : "var(--tropical)";
      });
      calcularTotalActual();
    });
  });

  gridExtras.querySelectorAll(".opcion-extra").forEach(btn => {
    btn.addEventListener("click", () => {
      const ext = db.extras.find(e => e.id === btn.dataset.id);
      if (extrasSel.has(ext.id)) {
        extrasSel.delete(ext.id);
        btn.style.background = "#fff";
        btn.style.color = "var(--tropical)";
      } else {
        extrasSel.set(ext.id, ext);
        btn.style.background = "var(--papaya)";
        btn.style.color = "#fff";
      }
      calcularTotalActual();
    });
  });

  btnAgregar.addEventListener("click", () => {
    const carrito = obtenerCarrito();
    const precioUnit = calcularTotalActual();
    const listaExtras = Array.from(extrasSel.values()).map(e => e.nombre);
    const claveUnica = `${saborSel.id}-${tamanoSel.id}-${listaExtras.sort().join("_")}`;

    const existente = carrito.find(item => item.clave === claveUnica);
    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({
        clave: claveUnica,
        sabor: saborSel.nombre,
        tamano: tamanoSel.nombre,
        extras: listaExtras,
        precioUnitario: precioUnit,
        cantidad: 1
      });
    }

    guardarCarrito(carrito);
    actualizarContador();
    const aviso = document.getElementById("aviso-agregado");
    if (aviso) {
      aviso.textContent = `Agregado al pedido: ${saborSel.nombre} (${tamanoSel.nombre})`;
      aviso.style.display = "block";
      setTimeout(() => { aviso.style.display = "none"; }, 2500);
    }
  });

  calcularTotalActual();
  actualizarContador();
}

function inicializarPedidosYFacturacion(db) {
  const selectZona = document.getElementById("zona-entrega");
  const tbodyCarrito = document.getElementById("tbody-carrito");
  const elSubtotal = document.getElementById("resumen-subtotal");
  const elEnvio = document.getElementById("resumen-envio");
  const elIsv = document.getElementById("resumen-isv");
  const elTotal = document.getElementById("resumen-total");
  const formCheckout = document.getElementById("form-checkout-tropiko");
  const panelTracker = document.getElementById("panel-tracker-vivo");
  const panelFactura = document.getElementById("panel-factura-sar");
  const tbodyBarra = document.getElementById("tbody-monitor-barra");
  const gridInventario = document.getElementById("control-inventario-db");
  const btnDescargarJson = document.getElementById("btn-descargar-json");

  // Poblar zonas de entrega desde JSON
  selectZona.innerHTML = db.zonasDelivery.map(z =>
    `<option value="${z.id}">${z.nombre} (${z.costo === 0 ? 'Sin costo' : formatoLps(z.costo)})</option>`
  ).join("");

  function renderCarrito() {
    const carrito = obtenerCarrito();
    const zona = db.zonasDelivery.find(z => z.id === selectZona.value) || db.zonasDelivery[0];

    if (carrito.length === 0) {
      tbodyCarrito.innerHTML = `<tr><td colspan="5">Tu carrito está vacío. Ve al <a href="programas.html">Catálogo</a> para armar tus sodas.</td></tr>`;
      elSubtotal.textContent = "L 0.00";
      elEnvio.textContent = formatoLps(zona.costo);
      elIsv.textContent = "L 0.00";
      elTotal.textContent = formatoLps(zona.costo);
      return;
    }

    let bruto = 0;
    tbodyCarrito.innerHTML = carrito.map((item, idx) => {
      const sub = item.precioUnitario * item.cantidad;
      bruto += sub;
      return `
        <tr>
          <td><strong>${item.sabor}</strong> (${item.tamano})</td>
          <td>${item.extras.length ? item.extras.join(", ") : "Estándar"}</td>
          <td>
            <button type="button" class="btn-qty" data-idx="${idx}" data-delta="-1" style="padding: 2px 8px;">-</button>
            <span style="margin: 0 6px; font-weight: 700;">${item.cantidad}</span>
            <button type="button" class="btn-qty" data-idx="${idx}" data-delta="1" style="padding: 2px 8px;">+</button>
          </td>
          <td>${formatoLps(sub)}</td>
          <td><button type="button" class="btn-del" data-idx="${idx}" style="padding: 2px 8px;">Quitar</button></td>
        </tr>
      `;
    }).join("");

    // Desglose fiscal Honduras (precios incluyen 15% ISV)
    const importeGravado = bruto / 1.15;
    const isv = bruto - importeGravado;
    const totalFinal = bruto + zona.costo;

    elSubtotal.textContent = formatoLps(importeGravado);
    elEnvio.textContent = formatoLps(zona.costo);
    elIsv.textContent = formatoLps(isv);
    elTotal.textContent = formatoLps(totalFinal);

    tbodyCarrito.querySelectorAll(".btn-qty").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = obtenerCarrito();
        const i = Number(btn.dataset.idx);
        c[i].cantidad += Number(btn.dataset.delta);
        if (c[i].cantidad <= 0) c.splice(i, 1);
        guardarCarrito(c);
        renderCarrito();
      });
    });

    tbodyCarrito.querySelectorAll(".btn-del").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = obtenerCarrito();
        c.splice(Number(btn.dataset.idx), 1);
        guardarCarrito(c);
        renderCarrito();
      });
    });
  }

  selectZona.addEventListener("change", renderCarrito);

  // Confirmar Pedido y Emitir Factura SAR
  formCheckout.addEventListener("submit", (e) => {
    e.preventDefault();
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
      alert("Agrega al menos una soda desde el Catálogo antes de confirmar.");
      return;
    }

    const cliente = document.getElementById("cliente-nombre").value.trim();
    const rtnCliente = document.getElementById("cliente-rtn").value.trim() || "Consumidor Final";
    const telefono = document.getElementById("cliente-telefono").value.trim();
    const direccion = document.getElementById("cliente-direccion").value.trim() || "Recoger en Las Colinas (OchoOcho)";
    const metodoPago = document.getElementById("metodo-pago").value;
    const zona = db.zonasDelivery.find(z => z.id === selectZona.value) || db.zonasDelivery[0];

    if (!cliente || !telefono) {
      alert("Completa tu nombre y teléfono de contacto.");
      return;
    }

    const bruto = carrito.reduce((acc, it) => acc + it.precioUnitario * it.cantidad, 0);
    const gravado = bruto / 1.15;
    const isv = bruto - gravado;
    const total = bruto + zona.costo;

    const numeroFactura = formatearCorrelativo(db.correlativoFactura);
    const codigoOrden = "TRK-" + String(1000 + db.correlativoFactura);
    db.correlativoFactura += 1;

    const nuevoPedido = {
      codigoOrden,
      numeroFactura,
      fecha: new Date().toLocaleString("es-HN"),
      cliente,
      rtnCliente,
      telefono,
      modalidad: zona.nombre,
      direccion,
      metodoPago,
      items: carrito,
      importeGravado: Number(gravado.toFixed(2)),
      isv: Number(isv.toFixed(2)),
      envio: zona.costo,
      total: Number(total.toFixed(2)),
      estado: "Orden Recibida"
    };

    db.pedidos.unshift(nuevoPedido);
    guardarDB(db);
    guardarCarrito([]);
    renderCarrito();
    renderMonitorBarra();
    mostrarTrackerYFactura(nuevoPedido);
  });

  function mostrarTrackerYFactura(pedido) {
    const pasos = ["Orden Recibida", "Preparando en Barra", "Lista / En Camino", "Entregada"];
    const indiceActual = pasos.indexOf(pedido.estado);

    panelTracker.style.display = "block";
    panelTracker.innerHTML = `
      <div style="background: #fff; border: 2px solid var(--tropical); border-radius: 14px; padding: 1.25rem; margin-bottom: 1.5rem;">
        <h3>Seguimiento en Vivo - Orden ${pedido.codigoOrden}</h3>
        <p><strong>Cliente:</strong> ${pedido.cliente} | <strong>Modalidad:</strong> ${pedido.modalidad}</p>
        <div class="grid" style="margin-top: 1rem;">
          <div class="row">
            ${pasos.map((paso, idx) => `
              <div class="col-12 col-m-3" style="padding: 0.35rem;">
                <div style="padding: 0.75rem; border-radius: 10px; text-align: center; font-weight: 700; background: ${idx <= indiceActual ? 'var(--tropical)' : '#f2ead8'}; color: ${idx <= indiceActual ? '#fff' : 'var(--tropical)'};">
                  ${idx + 1}. ${paso}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    panelFactura.style.display = "block";
    panelFactura.innerHTML = `
      <div id="area-impresion-factura" style="background: #fff; border: 1px solid #ccc; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid var(--tropical); padding-bottom: 1rem; flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <img src="imgs/Logo.jpg" alt="Logo Tropiko" style="width: 64px; height: 64px; border-radius: 50%;" />
            <div>
              <h3 style="margin: 0;">${db.empresa.nombre} Honduras</h3>
              <p style="margin: 0;">${db.empresa.ubicacion}</p>
              <p style="margin: 0;">RTN: ${db.empresa.rtn}</p>
            </div>
          </div>
          <div>
            <p style="margin: 0;"><strong>FACTURA COMERCIAL</strong></p>
            <p style="margin: 0;"><strong>No.:</strong> ${pedido.numeroFactura}</p>
            <p style="margin: 0;"><strong>Orden:</strong> ${pedido.codigoOrden}</p>
            <p style="margin: 0;"><strong>Fecha:</strong> ${pedido.fecha}</p>
          </div>
        </div>

        <div style="margin: 1rem 0; font-size: 0.92rem;">
          <p style="margin: 0.2rem 0;"><strong>CAI:</strong> ${db.empresa.cai}</p>
          <p style="margin: 0.2rem 0;"><strong>Rango Autorizado:</strong> ${db.empresa.rangoAutorizado} | <strong>Límite Emisión:</strong> ${db.empresa.fechaLimiteEmision}</p>
          <p style="margin: 0.2rem 0;"><strong>Cliente:</strong> ${pedido.cliente} | <strong>RTN Cliente:</strong> ${pedido.rtnCliente} | <strong>Tel:</strong> ${pedido.telefono}</p>
          <p style="margin: 0.2rem 0;"><strong>Entrega:</strong> ${pedido.modalidad} (${pedido.direccion}) | <strong>Pago:</strong> ${pedido.metodoPago}</p>
        </div>

        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Cant.</th>
                <th>Descripción</th>
                <th>Extras</th>
                <th>P. Unitario</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${pedido.items.map(it => `
                <tr>
                  <td>${it.cantidad}</td>
                  <td>Soda Artesanal ${it.sabor} (${it.tamano})</td>
                  <td>${it.extras.length ? it.extras.join(", ") : "Ninguno"}</td>
                  <td>${formatoLps(it.precioUnitario)}</td>
                  <td>${formatoLps(it.precioUnitario * it.cantidad)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <div style="margin-top: 1rem; text-align: right;">
          <p style="margin: 0.2rem 0;">Importe Gravado (15%): <strong>${formatoLps(pedido.importeGravado)}</strong></p>
          <p style="margin: 0.2rem 0;">ISV (15%): <strong>${formatoLps(pedido.isv)}</strong></p>
          <p style="margin: 0.2rem 0;">Costo de Envío: <strong>${formatoLps(pedido.envio)}</strong></p>
          <h3 style="margin: 0.5rem 0;">TOTAL A PAGAR: ${formatoLps(pedido.total)}</h3>
        </div>

        <div style="margin-top: 1rem; display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button type="button" class="btn" onclick="window.print()">Imprimir / Guardar Factura PDF</button>
        </div>
      </div>
    `;
  }

  function renderMonitorBarra() {
    const pasos = ["Orden Recibida", "Preparando en Barra", "Lista / En Camino", "Entregada"];
    if (db.pedidos.length === 0) {
      tbodyBarra.innerHTML = `<tr><td colspan="6">Aún no hay pedidos registrados en la base de datos JSON.</td></tr>`;
    } else {
      tbodyBarra.innerHTML = db.pedidos.map((p, idx) => `
        <tr>
          <td><strong>${p.codigoOrden}</strong><br><small>${p.numeroFactura}</small></td>
          <td>${p.cliente}<br><small>${p.telefono}</small></td>
          <td>${p.items.map(i => `${i.cantidad}x ${i.sabor} (${i.tamano})`).join("<br>")}</td>
          <td>${formatoLps(p.total)}</td>
          <td><strong>${p.estado}</strong></td>
          <td>
            <button type="button" class="btn-avanzar" data-idx="${idx}" style="padding: 4px 8px; margin-bottom: 4px;">Avanzar Estado</button>
            <button type="button" class="btn-ver-factura" data-idx="${idx}" style="padding: 4px 8px;">Ver Factura</button>
          </td>
        </tr>
      `).join("");
    }

    tbodyBarra.querySelectorAll(".btn-avanzar").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = db.pedidos[Number(btn.dataset.idx)];
        const actual = pasos.indexOf(p.estado);
        if (actual < pasos.length - 1) {
          p.estado = pasos[actual + 1];
          guardarDB(db);
          renderMonitorBarra();
          mostrarTrackerYFactura(p);
        }
      });
    });

    tbodyBarra.querySelectorAll(".btn-ver-factura").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = db.pedidos[Number(btn.dataset.idx)];
        mostrarTrackerYFactura(p);
        panelFactura.scrollIntoView({ behavior: "smooth" });
      });
    });

    // Control de inventario de sabores (Disponible / Agotado)
    gridInventario.innerHTML = db.sabores.map((s, idx) => `
      <div class="col-12 col-m-4" style="padding: 0.35rem;">
        <div style="background: #fff; padding: 0.75rem; border-radius: 10px; border: 1px solid #d8c9a8; display: flex; justify-content: space-between; align-items: center;">
          <span><strong>${s.nombre}</strong></span>
          <button type="button" class="btn-toggle-stock" data-idx="${idx}" style="padding: 4px 10px; background: ${s.disponible ? 'var(--tropical)' : 'var(--papaya)'}; color: #fff; border: none; border-radius: 6px; cursor: pointer;">
            ${s.disponible ? 'Disponible' : 'Agotado'}
          </button>
        </div>
      </div>
    `).join("");

    gridInventario.querySelectorAll(".btn-toggle-stock").forEach(btn => {
      btn.addEventListener("click", () => {
        const s = db.sabores[Number(btn.dataset.idx)];
        s.disponible = !s.disponible;
        guardarDB(db);
        renderMonitorBarra();
      });
    });
  }

  // Exportar respaldo completo de la Base de Datos JSON
  if (btnDescargarJson) {
    btnDescargarJson.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tropiko_base_datos_respaldo.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  renderCarrito();
  renderMonitorBarra();
  if (db.pedidos.length > 0) {
    mostrarTrackerYFactura(db.pedidos[0]);
  }
}