import { formatearPrecio } from '../lib/precios.js';

export function extraerTelefonoWhatsApp(local, enlaceVisita) {
  const fuentes = [enlaceVisita, local?.whatsapp];
  for (const fuente of fuentes) {
    if (!fuente || typeof fuente !== 'string') continue;
    const matchWa = fuente.match(/wa\.me\/(\d+)/) || fuente.match(/phone=(\d+)/);
    if (matchWa) return matchWa[1];
    const digitos = fuente.replace(/\D/g, '');
    if (digitos.length >= 8) {
      return digitos.startsWith('54') ? digitos : `549${digitos.replace(/^0+/, '')}`;
    }
  }
  return '';
}

export function datosTransferenciaDeLocal(local) {
  const tema = local?.tema || {};
  const slug = local?.slug || 'local';
  return {
    titular: tema.titular || local?.titular || local?.nombre || 'Comercio',
    banco: tema.banco || local?.banco || 'Mercado Pago',
    alias: tema.alias || local?.alias || `${slug}.oestack.mp`,
    cbu: tema.cbu || local?.cbu || '0000003100098765432109',
    linkMp: tema.link_mp || local?.link_mp || '',
  };
}

export function construirMensajeWhatsApp({ local, items, total, datos }) {
  const lineas = [];
  lineas.push(`*Nuevo pedido — ${local?.nombre || 'Menú digital'}*`);
  lineas.push('');
  lineas.push('*Detalle del pedido:*');

  for (const item of items) {
    const variante = item.variante ? ` (${item.variante})` : '';
    const subtotal = formatearPrecio(item.precio * item.cantidad);
    lineas.push(`• ${item.cantidad}x ${item.nombre}${variante} — ${subtotal}`);
  }

  lineas.push('');
  lineas.push(`*Total:* ${formatearPrecio(total)}`);
  lineas.push('');
  lineas.push('*Datos del comprador:*');
  lineas.push(`• Nombre: ${datos.nombre.trim()}`);
  lineas.push(`• Contacto: ${datos.contacto.trim()}`);

  if (datos.entrega === 'envio') {
    lineas.push('• Entrega: Envío a domicilio');
    lineas.push(`• Dirección: ${datos.direccion.trim()}`);
    if (datos.referencias.trim()) {
      lineas.push(`• Referencias: ${datos.referencias.trim()}`);
    }
  } else {
    lineas.push('• Entrega: Retiro en el local');
  }

  if (datos.pago === 'efectivo') {
    if (datos.abonoJusto) {
      lineas.push('• Pago: Efectivo (abona con el monto justo)');
    } else {
      const monto = Number(datos.pagaCon) || 0;
      const vuelto = monto > total ? ` · Vuelto: ${formatearPrecio(monto - total)}` : '';
      lineas.push(`• Pago: Efectivo (abona con ${formatearPrecio(monto)}${vuelto})`);
    }
  } else if (datos.pago === 'mercadopago') {
    lineas.push('• Pago: Link de Mercado Pago');
  } else {
    lineas.push('• Pago: Transferencia bancaria');
  }

  if (datos.notas.trim()) {
    lineas.push(`• Notas: ${datos.notas.trim()}`);
  }

  return lineas.join('\n');
}

export function construirUrlWhatsApp(telefono, mensaje) {
  const texto = encodeURIComponent(mensaje);
  return telefono ? `https://wa.me/${telefono}?text=${texto}` : `https://wa.me/?text=${texto}`;
}
