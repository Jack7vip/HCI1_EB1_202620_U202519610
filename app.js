/**
 * PetroPerú Conecta - Lógica de Interacción, Navegación y Simulaciones IA
 * Compatible con GitHub Pages mediante rutas relativas y almacenamiento local.
 */

(function () {
  "use strict";

  // Utilidad global: mostrar notificación de estado accesible
  function mostrarFeedback(mensaje) {
    const banner = document.getElementById("toast-feedback");
    if (!banner) return;
    banner.textContent = mensaje;
    clearTimeout(window.__feedbackTimer);
    window.__feedbackTimer = setTimeout(() => {
      banner.textContent = "";
    }, 4200);
  }

  // Utilidad global: generar descarga real de archivo de texto
  function descargarArchivoTexto(nombreArchivo, contenido) {
    const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
    mostrarFeedback(`Archivo descargado: ${nombreArchivo}`);
  }

  const paginaActual = document.body.dataset.page;

  /* ========================================================================
     1. INTERFAZ CONDUCTORES PARTICULARES (index.html)
     ======================================================================== */
  if (paginaActual === "conductores") {
    const estacionesPorDistrito = {
      "villa el salvador": { nombre: "Estación A (Av. Separadora Industrial)", g90: 15.0, g95: 16.5 },
      "san isidro": { nombre: "Estación PetroPerú Javier Prado", g90: 15.8, g95: 17.4 },
      "santiago de surco": { nombre: "Estación Surco Primavera", g90: 15.4, g95: 16.9 },
      "miraflores": { nombre: "Estación Miraflores Benavides", g90: 15.9, g95: 17.5 },
      "los olivos": { nombre: "Estación Panamericana Norte", g90: 14.9, g95: 16.3 }
    };

    let estacionActual = estacionesPorDistrito["villa el salvador"];
    let gasolinaSeleccionada = "95";

    const formBuscar = document.getElementById("form-buscar-estacion");
    const inputDistrito = document.getElementById("input-distrito");
    const elNombrePrecio = document.getElementById("estacion-nombre-precio");
    const elActualizado = document.getElementById("estacion-actualizado");
    const elPrecio95 = document.getElementById("precio-g95");
    const elPrecio90 = document.getElementById("precio-g90");

    function actualizarComparador() {
      elPrecio95.textContent = `S/ ${estacionActual.g95.toFixed(2)} / gal`;
      elPrecio90.textContent = `S/ ${estacionActual.g90.toFixed(2)} / gal`;

      const precioUnitario = gasolinaSeleccionada === "95" ? estacionActual.g95 : estacionActual.g90;
      document.getElementById("comp-motor").textContent =
        gasolinaSeleccionada === "95"
          ? "Motores modernos / inyección directa"
          : "Motores convencionales / uso urbano";
      document.getElementById("comp-tanque").textContent = `S/ ${(precioUnitario * 10).toFixed(2)}`;
      document.getElementById("comp-rendimiento").textContent =
        gasolinaSeleccionada === "95" ? "48 km/gal en ciudad" : "44 km/gal en ciudad";
    }

    formBuscar.addEventListener("submit", (e) => {
      e.preventDefault();
      const texto = inputDistrito.value.trim();
      if (!texto) {
        mostrarFeedback("Ingresa un distrito para buscar estaciones.");
        inputDistrito.focus();
        return;
      }

      const clave = texto.toLowerCase();
      estacionActual = estacionesPorDistrito[clave] || {
        nombre: `Estación Conecta (${texto})`,
        g90: 15.2,
        g95: 16.7
      };

      elNombrePrecio.textContent = `${estacionActual.nombre}: S/ ${estacionActual.g90.toFixed(2)}`;
      elActualizado.textContent = `— actualizado hoy (${texto})`;
      actualizarComparador();
      mostrarFeedback(`Precios actualizados para ${texto}.`);
    });

    // Botones Gasolina 95 y Gasolina 90
    document.querySelectorAll(".pill-select-btn[data-fuel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pill-select-btn[data-fuel]").forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        gasolinaSeleccionada = btn.dataset.fuel;
        actualizarComparador();
      });
    });

    // Consumo responsable
    const consejosEco = [
      "Mantén la presión adecuada de los neumáticos (32 PSI) y evita aceleraciones bruscas para reducir hasta un 12 % el consumo de combustible.",
      "Apaga el motor en detenciones mayores a 60 segundos; el ralentí prolongado consume hasta 0.8 litros por hora.",
      "Realiza el cambio de filtro de aire cada 10,000 km para optimizar la mezcla aire-combustible de tu motor."
    ];
    let indiceConsejo = 0;

    const btnEco = document.getElementById("btn-eco-conduccion");
    const panelEco = document.getElementById("panel-eco-tips");
    const textoEco = document.getElementById("eco-tip-texto");
    const btnSigTip = document.getElementById("btn-siguiente-tip");

    btnEco.addEventListener("click", () => {
      const abierto = !panelEco.hidden;
      panelEco.hidden = abierto;
      btnEco.setAttribute("aria-expanded", String(!abierto));
    });

    btnSigTip.addEventListener("click", () => {
      indiceConsejo = (indiceConsejo + 1) % consejosEco.length;
      textoEco.textContent = consejosEco[indiceConsejo];
    });

    // Simulación IA Conductores
    const inputVehiculo = document.getElementById("input-modelo-vehiculo");
    const editorConductor = document.getElementById("ia-conductor-editor");
    const selectFuente = document.getElementById("select-fuente-ia");
    const selectPrioridadCond = document.getElementById("select-prioridad-conductor");
    const iaCondTitulo = document.getElementById("ia-cond-titulo");
    const iaCondTexto = document.getElementById("ia-cond-texto");
    const iaCondEstado = document.getElementById("ia-cond-estado");

    function generarRecomendacionConductor() {
      const modelo = inputVehiculo.value.trim() || "Vehículo Particular";
      const fuente = selectFuente.value;
      const prioridad = selectPrioridadCond.value;
      const octanaje = prioridad === "Ahorro económico" ? "Gasolina 90" : "Gasolina 95";
      const precio = octanaje === "Gasolina 95" ? estacionActual.g95 : estacionActual.g90;

      iaCondTitulo.textContent = `Recomendación para ${modelo}:`;
      iaCondTexto.innerHTML = `Abastece <strong>${octanaje}</strong> en <strong>${estacionActual.nombre}</strong> a S/ ${precio.toFixed(
        2
      )}/gal (${prioridad}). Fuente activa: ${fuente}.`;
      iaCondEstado.textContent = "Estado: Recomendación actualizada";
    }

    document.getElementById("btn-ia-consultar-conductor").addEventListener("click", () => {
      generarRecomendacionConductor();
      mostrarFeedback("Consulta IA generada correctamente.");
    });

    document.getElementById("btn-mod-fuente").addEventListener("click", () => {
      editorConductor.hidden = !editorConductor.hidden;
    });

    document.getElementById("btn-aplicar-mod-conductor").addEventListener("click", () => {
      editorConductor.hidden = true;
      generarRecomendacionConductor();
      mostrarFeedback("Fuente y prioridad IA modificadas.");
    });

    document.getElementById("btn-aceptar-cond").addEventListener("click", () => {
      iaCondEstado.textContent = "Estado: Aceptada y fijada como ruta preferida";
      mostrarFeedback("Recomendación IA aceptada.");
    });

    document.getElementById("btn-descartar-cond").addEventListener("click", () => {
      iaCondTitulo.textContent = "Recomendación descartada";
      iaCondTexto.textContent = "Ingresa otro modelo de vehículo o cambia la fuente de datos para una nueva consulta.";
      iaCondEstado.textContent = "Estado: Descartada";
      mostrarFeedback("Recomendación descartada.");
    });

    document.getElementById("btn-descargar-cond").addEventListener("click", () => {
      const contenido = [
        "PETROPERU CONECTA - REPORTE ASISTENTE IA (CONDUCTORES)",
        `Fecha: ${new Date().toLocaleString("es-PE")}`,
        `Vehículo: ${inputVehiculo.value}`,
        `Estación sugerida: ${estacionActual.nombre}`,
        `Detalle: ${iaCondTexto.textContent}`,
        `${iaCondEstado.textContent}`
      ].join("
");
      descargarArchivoTexto("recomendacion_conductor_petroperu.txt", contenido);
    });
  }

  /* ========================================================================
     2. INTERFAZ TRANSPORTISTAS (transportistas.html)
     ======================================================================== */
  if (paginaActual === "transportistas") {
    const estacionesRuta = [
      {
        nombre: "Estación A",
        precio: 15.0,
        distancia: "5 km",
        stock: "Stock Alto (18,000 gal)",
        tipoStock: "ok",
        detalle: "Estación A (Km 25 Panamericana Sur): Diésel B5 S-50 UV disponible. 4 surtidores de alto caudal y patio de maniobras."
      },
      {
        nombre: "Estación B",
        precio: 15.5,
        distancia: "12 km",
        stock: "Stock Medio (9,400 gal)",
        tipoStock: "ok",
        detalle: "Estación B (Km 68 Panamericana Sur): Diésel B5 S-50 UV disponible. Zona de descanso y balanza certificada."
      },
      {
        nombre: "Estación C",
        precio: 16.0,
        distancia: "18 km",
        stock: "Stock Limitado (3,100 gal)",
        tipoStock: "warn",
        detalle: "Estación C (Km 112 Panamericana Sur): Diésel B5 S-50 UV con stock reducido. Se recomienda reservar carga."
      }
    ];

    const listaEstacionesEl = document.getElementById("lista-estaciones-ruta");
    const detalleRutaTexto = document.getElementById("detalle-ruta-texto");
    const corredorLabel = document.getElementById("ruta-corredor-label");

    function renderizarEstacionesRuta() {
      listaEstacionesEl.innerHTML = estacionesRuta
        .map(
          (est, idx) => `
          <button type="button" class="pill-select-btn ${idx === 0 ? "active" : ""}" data-station-idx="${idx}" role="listitem">
            <span>${est.nombre} · <strong>S/ ${est.precio.toFixed(2)}</strong> · ${est.distancia}</span>
            <span class="stock-badge ${est.tipoStock}">${est.stock}</span>
          </button>`
        )
        .join("");

      listaEstacionesEl.querySelectorAll(".pill-select-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          listaEstacionesEl.querySelectorAll(".pill-select-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const item = estacionesRuta[Number(btn.dataset.stationIdx)];
          detalleRutaTexto.innerHTML = `<strong>${item.detalle.split(":")[0]}:</strong>${item.detalle.split(":")[1]}`;
        });
      });
    }

    document.getElementById("form-buscar-ruta").addEventListener("submit", (e) => {
      e.preventDefault();
      const origen = document.getElementById("input-origen").value.trim() || "Origen";
      const destino = document.getElementById("input-destino").value.trim() || "Destino";
      corredorLabel.textContent = `Corredor: ${origen} → ${destino}`;
      renderizarEstacionesRuta();
      mostrarFeedback(`Estaciones actualizadas en ruta ${origen} - ${destino}.`);
    });

    // Modo sin conexión + Descargar ruta
    let modoOfflineActivo = false;
    const badgeOffline = document.getElementById("estado-offline-badge");

    document.getElementById("btn-simular-offline").addEventListener("click", (e) => {
      modoOfflineActivo = !modoOfflineActivo;
      badgeOffline.classList.toggle("is-offline", modoOfflineActivo);
      badgeOffline.textContent = modoOfflineActivo
        ? "Sin conexión · Leyendo caché local"
        : "En línea · Caché listo";
      e.target.textContent = modoOfflineActivo ? "Volver a modo en línea" : "Simular modo sin señal";
      mostrarFeedback(
        modoOfflineActivo
          ? "Modo sin conexión activado: datos cargados desde memoria local."
          : "Conexión restablecida."
      );
    });

    document.getElementById("btn-descargar-ruta").addEventListener("click", () => {
      const origen = document.getElementById("input-origen").value;
      const destino = document.getElementById("input-destino").value;
      localStorage.setItem("petroperu_ruta_offline", JSON.stringify({ origen, destino, estacionesRuta }));

      const contenido = [
        "PETROPERU CONECTA - HOJA DE RUTA SIN CONEXION",
        `Ruta: ${origen} -> ${destino}`,
        `Guardado: ${new Date().toLocaleString("es-PE")}`,
        "---------------------------------------------",
        ...estacionesRuta.map((e) => `${e.nombre} | S/ ${e.precio.toFixed(2)}/gal | Distancia: ${e.distancia} | ${e.stock}`)
      ].join("
");
      descargarArchivoTexto("ruta_offline_transportista.txt", contenido);
    });

    // Simulación IA Transportistas
    const selectPrioridadRuta = document.getElementById("select-prioridad-ruta");
    const editorRuta = document.getElementById("ia-ruta-editor");
    const inputGalonesFlota = document.getElementById("input-galones-flota");
    const selectTipoUnidad = document.getElementById("select-tipo-unidad");
    const iaRutaTitulo = document.getElementById("ia-ruta-titulo");
    const iaRutaTexto = document.getElementById("ia-ruta-texto");
    const iaRutaEstado = document.getElementById("ia-ruta-estado");

    function calcularRecomendacionRuta() {
      const prio = selectPrioridadRuta.value;
      const galones = Number(inputGalonesFlota.value) || 120;
      const unidad = selectTipoUnidad.value;

      const elegida = prio === "distancia" ? estacionesRuta[0] : prio === "balanceado" ? estacionesRuta[1] : estacionesRuta[0];
      const ahorro = ((16.0 - elegida.precio) * galones).toFixed(2);

      iaRutaTitulo.textContent = `Parada óptima recomendada: ${elegida.nombre} (${elegida.distancia})`;
      iaRutaTexto.innerHTML = `Para <strong>${galones} galones</strong> (${unidad}), <strong>${elegida.nombre} (S/ ${elegida.precio.toFixed(
        2
      )}/gal)</strong> genera un ahorro de <strong>S/ ${ahorro}</strong> frente a Estación C, con disponibilidad confirmada.`;
      iaRutaEstado.textContent = "Estado: Sugerencia actualizada";
    }

    document.getElementById("btn-ia-consultar-ruta").addEventListener("click", () => {
      calcularRecomendacionRuta();
      mostrarFeedback("IA calculó la mejor estación en ruta.");
    });

    document.getElementById("btn-mod-ruta").addEventListener("click", () => {
      editorRuta.hidden = !editorRuta.hidden;
    });

    document.getElementById("btn-aplicar-mod-ruta").addEventListener("click", () => {
      editorRuta.hidden = true;
      calcularRecomendacionRuta();
      mostrarFeedback("Parámetros de flota actualizados.");
    });

    document.getElementById("btn-elegir-ruta").addEventListener("click", () => {
      iaRutaEstado.textContent = "Estado: Parada elegida y agregada al itinerario";
      mostrarFeedback("Estación recomendada elegida para tu ruta.");
    });

    document.getElementById("btn-descartar-ruta").addEventListener("click", () => {
      iaRutaTitulo.textContent = "Sugerencia de parada descartada";
      iaRutaTexto.textContent = "Selecciona otra prioridad (precio o distancia) y presiona Consultar.";
      iaRutaEstado.textContent = "Estado: Descartada";
      mostrarFeedback("Sugerencia descartada.");
    });

    document.getElementById("btn-descargar-ia-ruta").addEventListener("click", () => {
      const contenido = [
        "PETROPERU CONECTA - REPORTE IA TRANSPORTISTAS",
        `Fecha: ${new Date().toLocaleString("es-PE")}`,
        `${iaRutaTitulo.textContent}`,
        `${iaRutaTexto.textContent}`,
        `${iaRutaEstado.textContent}`
      ].join("
");
      descargarArchivoTexto("recomendacion_ruta_petroperu.txt", contenido);
    });

    renderizarEstacionesRuta();
  }

  /* ========================================================================
     3. INTERFAZ PROPIETARIOS DE ESTACIONES DE SERVICIO (estaciones.html)
     ======================================================================== */
  if (paginaActual === "estaciones") {
    let pasoActual = 1;
    let contadorPedidos = 3;

    const pedidosMap = {
      "001": "Pedido 001: Cisterna placa B4X-892 con 8,000 gal de Diésel B5 S-50. Llegada estimada: hoy 14:30 h."
    };

    const stepPills = document.querySelectorAll(".step-pill");
    const stepPanels = document.querySelectorAll(".wizard-step-panel");
    const btnSiguientePaso = document.getElementById("btn-siguiente-paso");

    function irAPaso(numPaso) {
      pasoActual = numPaso;
      stepPills.forEach((pill) => {
        const activo = Number(pill.dataset.step) === pasoActual;
        pill.classList.toggle("active", activo);
        pill.setAttribute("aria-selected", String(activo));
      });

      stepPanels.forEach((panel) => {
        panel.hidden = Number(panel.dataset.stepPanel) !== pasoActual;
      });

      if (pasoActual === 3) {
        const est = document.getElementById("sol-estacion").value;
        const prod = document.getElementById("sol-producto").value;
        const vol = Number(document.getElementById("sol-volumen").value).toLocaleString("es-PE");
        const ven = document.getElementById("sol-ventana").value;
        document.getElementById("texto-resumen-solicitud").textContent = `${est} · ${vol} gal de ${prod} · ${ven}.`;
        btnSiguientePaso.textContent = "Confirmar pedido";
      } else {
        btnSiguientePaso.textContent = "Siguiente";
      }
    }

    stepPills.forEach((pill) => {
      pill.addEventListener("click", () => irAPaso(Number(pill.dataset.step)));
    });

    function agregarPedidoASeguimiento(producto, volumen) {
      const id = String(contadorPedidos).padStart(3, "0");
      contadorPedidos += 1;
      pedidosMap[id] = `Pedido ${id}: ${Number(volumen).toLocaleString(
        "es-PE"
      )} gal de ${producto}. Orden registrada y asignada a despacho en Planta Conchán.`;

      const lista = document.getElementById("lista-pedidos-seguimiento");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill-select-btn";
      btn.dataset.orderId = id;
      btn.innerHTML = `<span><strong>Pedido ${id}</strong> — Confirmado</span><span class="stock-badge ok">Programado</span>`;
      lista.appendChild(btn);

      btn.addEventListener("click", () => {
        lista.querySelectorAll(".pill-select-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("detalle-pedido-texto").textContent = pedidosMap[id];
      });
      btn.click();
    }

    btnSiguientePaso.addEventListener("click", () => {
      if (pasoActual < 3) {
        irAPaso(pasoActual + 1);
      } else {
        const prod = document.getElementById("sol-producto").value;
        const vol = document.getElementById("sol-volumen").value;
        agregarPedidoASeguimiento(prod, vol);
        mostrarFeedback("Solicitud enviada y agregada a Seguimiento de pedidos.");
        irAPaso(1);
      }
    });

    document.getElementById("btn-guardar-borrador").addEventListener("click", () => {
      const borrador = {
        estacion: document.getElementById("sol-estacion").value,
        producto: document.getElementById("sol-producto").value,
        volumen: document.getElementById("sol-volumen").value,
        ventana: document.getElementById("sol-ventana").value
      };
      localStorage.setItem("petroperu_borrador_solicitud", JSON.stringify(borrador));
      mostrarFeedback("Borrador de solicitud guardado localmente.");
    });

    // Evento inicial Pedido 001
    document.querySelector('.pill-select-btn[data-order-id="001"]').addEventListener("click", (e) => {
      document.querySelectorAll("#lista-pedidos-seguimiento .pill-select-btn").forEach((b) => b.classList.remove("active"));
      e.currentTarget.classList.add("active");
      document.getElementById("detalle-pedido-texto").textContent = pedidosMap["001"];
    });

    // Alerta Pedido 002 - Retrasado
    const btnAlerta = document.getElementById("btn-detalle-alerta");
    const panelAlerta = document.getElementById("panel-alerta-detalle");

    btnAlerta.addEventListener("click", () => {
      const abierto = !panelAlerta.hidden;
      panelAlerta.hidden = abierto;
      btnAlerta.setAttribute("aria-expanded", String(!abierto));
    });

    document.getElementById("btn-reprogramar-alerta").addEventListener("click", () => {
      document.getElementById("texto-incidencia-alerta").textContent =
        "Ventana reprogramada a las 16:15 h. Equipo de patio notificado.";
      mostrarFeedback("Nueva ventana de recepción confirmada para Pedido 002.");
    });

    // Simulación IA Previsión de Abastecimiento
    const inputInvActual = document.getElementById("input-inventario-actual");
    const inputCantSugerida = document.getElementById("input-cantidad-sugerida");
    const iaEstTexto = document.getElementById("ia-est-texto");
    const iaEstEstado = document.getElementById("ia-est-estado");
    const btnEditarPrev = document.getElementById("btn-editar-prevision");
    let modoEdicionPrevision = false;

    function actualizarTextoPrevision() {
      const inv = Number(inputInvActual.value) || 0;
      const sug = Number(inputCantSugerida.value) || 0;
      const diasCobertura = ((inv + sug) / 1950).toFixed(1);
      iaEstTexto.innerHTML = `Con <strong>${inv.toLocaleString(
        "es-PE"
      )} gal</strong> en tanque y demanda proyectada de 1,950 gal/día, se sugiere pedir <strong>${sug.toLocaleString(
        "es-PE"
      )} gal</strong> para cubrir ${diasCobertura} días sin riesgo de quiebre.`;
    }

    btnEditarPrev.addEventListener("click", () => {
      modoEdicionPrevision = !modoEdicionPrevision;
      inputInvActual.readOnly = !modoEdicionPrevision;
      inputCantSugerida.readOnly = !modoEdicionPrevision;

      if (modoEdicionPrevision) {
        btnEditarPrev.textContent = "Guardar edición";
        inputInvActual.focus();
        mostrarFeedback("Edición habilitada: ajusta inventario o cantidad sugerida.");
      } else {
        btnEditarPrev.textContent = "Editar";
        actualizarTextoPrevision();
        iaEstEstado.textContent = "Estado: Valores modificados manualmente";
        mostrarFeedback("Previsión recalculada con nuevos valores.");
      }
    });

    inputInvActual.addEventListener("input", () => {
      const inv = Number(inputInvActual.value) || 0;
      inputCantSugerida.value = Math.max(1000, 12700 - inv);
      actualizarTextoPrevision();
    });

    document.getElementById("btn-aceptar-prevision").addEventListener("click", () => {
      const sug = Number(inputCantSugerida.value) || 8500;
      iaEstEstado.textContent = "Estado: Previsión aceptada y convertida en pedido";
      agregarPedidoASeguimiento("Mix Combustibles (Previsión IA)", sug);
      mostrarFeedback("Previsión IA aceptada. Orden generada en Seguimiento.");
    });

    document.getElementById("btn-rechazar-prevision").addEventListener("click", () => {
      iaEstEstado.textContent = "Estado: Previsión rechazada por el operador";
      mostrarFeedback("Previsión IA rechazada.");
    });

    document.getElementById("btn-descargar-prevision").addEventListener("click", () => {
      const contenido = [
        "PETROPERU CONECTA - PREVISION IA DE ABASTECIMIENTO",
        `Fecha: ${new Date().toLocaleString("es-PE")}`,
        `Inventario actual: ${inputInvActual.value} gal`,
        `Cantidad sugerida: ${inputCantSugerida.value} gal`,
        `Análisis: ${iaEstTexto.textContent}`,
        `${iaEstEstado.textContent}`
      ].join("
");
      descargarArchivoTexto("prevision_abastecimiento_estacion.txt", contenido);
    });
  }
})();
