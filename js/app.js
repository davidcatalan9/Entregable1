
const CATEGORIAS_PERMITIDAS = ["Alimentación", "Transporte", "Vivienda", "Servicios", "Salud", "Ocio", "Educación", "Otros"];
const ALERTA_PORCENTAJE_GASTO = 0.19;
const MONEDA = "CLP";

let ingresoMensual = 0;
let gastos = [];

function esNumeroValido(valor) {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

function toNumeroSeguro(texto) {
  if (typeof texto !== "string") return NaN;
  const normalizado = texto.replace(",", ".");
  return parseFloat(normalizado);
}

function formatearMoneda(n) {
  try {
    return new Intl.NumberFormat("es-CL", { style: "currency", currency: MONEDA, maximumFractionDigits: 0 }).format(n);
  } catch (_) {
    return `${n.toFixed(0)} ${MONEDA}`;
  }
}



function solicitarGasto() {
  const montoTxt = prompt(" Monto del gasto (solo números). Ej: 80000");
  if (montoTxt === null) return false;
  const monto = toNumeroSeguro(montoTxt);
  if (!esNumeroValido(monto)) {
    alert(" Monto inválido. No se registró el gasto.");
    return false;
  }

  const categoria = prompt(
    "Categoría del gasto:\n" + CATEGORIAS_PERMITIDAS.map((c, i) => `  ${i + 1}. ${c}`).join("\n") + "\n\nPuedes escribir el nombre o el número de la lista."
  );
  if (categoria === null) return false;

  let categoriaFinal = categoria.trim();
  const indice = Number.parseInt(categoriaFinal, 10);
  if (Number.isInteger(indice) && indice >= 1 && indice <= CATEGORIAS_PERMITIDAS.length) {
    categoriaFinal = CATEGORIAS_PERMITIDAS[indice - 1];
  }
  if (!CATEGORIAS_PERMITIDAS.includes(categoriaFinal)) {
    alert("Categoría no válida. Se usará 'Otros'.");
    categoriaFinal = "Otros";
  }

  const descripcion = prompt(" Descripción breve del gasto (opcional).");
  gastos.push({ monto, categoria: categoriaFinal, descripcion: descripcion?.trim() || "" });
  console.log("+ Gasto agregado:", { monto, categoria: categoriaFinal, descripcion });
  return true;
}

function calcularTotales() {
  let totalGastos = 0;
  const porCategoria = {};

  for (const item of gastos) {
    totalGastos += item.monto;
    porCategoria[item.categoria] = (porCategoria[item.categoria] || 0) + item.monto;
  }

  const balance = ingresoMensual - totalGastos;
  return { totalGastos, balance, porCategoria };
}

function mostrarResumen() {
  const { totalGastos, balance, porCategoria } = calcularTotales();

  console.group("Resumen de presupuesto");
  console.log("Ingreso:", formatearMoneda(ingresoMensual));
  console.log("Total de gastos:", formatearMoneda(totalGastos));
  console.log("Balance:", formatearMoneda(balance));
  console.groupCollapsed("Detalle por categoría");
  for (const [cat, suma] of Object.entries(porCategoria)) {
    console.log(`- ${cat}: ${formatearMoneda(suma)}`);
  }
  console.groupEnd();

  console.groupCollapsed("Listado de gastos");
  gastos.forEach((g, i) => {
    console.log(`#${i + 1}`, formatearMoneda(g.monto), "|", g.categoria, "|", g.descripcion);
  });
  console.groupEnd();
  console.groupEnd();

  let mensaje = " Resumen mensual\n\n";
  mensaje += `Ingreso: ${formatearMoneda(ingresoMensual)}\n`;
  mensaje += `Gastos: ${formatearMoneda(totalGastos)}\n`;
  mensaje += `Balance: ${formatearMoneda(balance)}\n\n`;
  if (ingresoMensual > 0 && totalGastos >= ingresoMensual) {
    mensaje += "Has gastado igual o más que tu ingreso. Revisa tus gastos.\n";
  } else if (ingresoMensual > 0 && totalGastos >= ingresoMensual * ALERTA_PORCENTAJE_GASTO) {
    mensaje += "Atención: superaste el 80% de tu ingreso.\n";
  } else {
    mensaje += "Vas bien: tu nivel de gasto está bajo control.\n";
  }

  alert(mensaje);
}

function iniciarSimulador() {
  const okIngreso = solicitarIngresoMensual();
  if (!okIngreso) {
    alert("Operación cancelada.");
    return;
  }
  while (true) {
    const agregado = solicitarGasto();
    if (!agregado) {
      const continuar = confirm("¿Quieres intentar agregar otro gasto?");
      if (!continuar) break;
    } else {
      const mas = confirm("¿Agregar otro gasto?");
      if (!mas) break;
    }
  }

  mostrarResumen();
}

window.iniciarSimulador = iniciarSimulador;
window.mostrarResumen = mostrarResumen;
window.solicitarGasto = solicitarGasto;

function solicitarIngresoMensual() {
  while (true) {
    const input = prompt("💼 Ingreso mensual (solo números). Ej: 850000");
    if (input === null) return false;
    const n = toNumeroSeguro(input);
    if (esNumeroValido(n)) {
      ingresoMensual = n;
      console.clear();
      console.info("Ingreso mensual registrado:", formatearMoneda(ingresoMensual));
      return true;
    }
    alert("Monto inválido. Intenta nuevamente (solo números, sin símbolos).");
  }
}

iniciarSimulador();
