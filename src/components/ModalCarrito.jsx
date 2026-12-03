import { useEffect, useState } from 'react';
import { useCarrito } from '../carrito/useCarrito.js';
import {
  construirMensajeWhatsApp,
  construirUrlWhatsApp,
  datosTransferenciaDeLocal,
  extraerTelefonoWhatsApp,
} from '../carrito/whatsappPedido.js';
import { useTextoTraducido } from '../i18n/useTextoTraducido.js';
import { formatearPrecio } from '../lib/precios.js';

function FilaItemCarrito({ item, onSumar, onRestar }) {
  const nombre = useTextoTraducido(item.nombre);
  const variante = useTextoTraducido(item.variante || '');
  return (
    <li className="carrito-item">
      <div className="carrito-item__info">
        <p className="carrito-item__nombre">
          {nombre}
          {variante ? <span className="carrito-item__variante"> · {variante}</span> : null}
        </p>
        <p className="carrito-item__precio">
          {formatearPrecio(item.precio)} c/u · <strong>{formatearPrecio(item.precio * item.cantidad)}</strong>
        </p>
      </div>
      <div className="carrito-stepper" aria-label={nombre}>
        <button type="button" className="carrito-stepper__btn" onClick={() => onRestar(item.clave)} aria-label="Restar uno">
          −
        </button>
        <span className="carrito-stepper__cant">{item.cantidad}</span>
        <button type="button" className="carrito-stepper__btn" onClick={() => onSumar(item.clave)} aria-label="Sumar uno">
          +
        </button>
      </div>
    </li>
  );
}

export default function ModalCarrito({ local, enlaceVisita }) {
  const { items, abierto, total, cerrarCarrito, incrementarItem, decrementarItem, vaciarCarrito } = useCarrito();
  const [paso, setPaso] = useState('detalle');
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [entrega, setEntrega] = useState('retiro');
  const [direccion, setDireccion] = useState('');
  const [referencias, setReferencias] = useState('');
  const [pago, setPago] = useState('efectivo');
  const [pagaCon, setPagaCon] = useState('');
  const [abonoJusto, setAbonoJusto] = useState(false);
  const [notas, setNotas] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [copiado, setCopiado] = useState('');

  useEffect(() => {
    if (!abierto) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const alTeclar = (e) => {
      if (e.key === 'Escape') cerrarCarrito();
    };
    window.addEventListener('keydown', alTeclar);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', alTeclar);
    };
  }, [abierto, cerrarCarrito]);

  if (!abierto) return null;

  const datosBanco = datosTransferenciaDeLocal(local);
  const telefonoDestino = extraerTelefonoWhatsApp(local, enlaceVisita);
  const montoEfectivo = Number(pagaCon) || 0;
  const vuelto = pago === 'efectivo' && !abonoJusto && montoEfectivo > total ? montoEfectivo - total : 0;

  const copiarTexto = (clave, valor) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(valor).catch(() => {});
    }
    setCopiado(clave);
    setTimeout(() => setCopiado(''), 2200);
  };

  const manejarCompra = (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setErrorForm('Ingresá tu nombre para registrar el pedido.');
      return;
    }
    if (!contacto.trim()) {
      setErrorForm('Ingresá un teléfono o WhatsApp de contacto.');
      return;
    }
    if (entrega === 'envio' && !direccion.trim()) {
      setErrorForm('Ingresá la dirección de entrega.');
      return;
    }
    if (pago === 'efectivo' && !abonoJusto) {
      if (!pagaCon.trim() || montoEfectivo <= 0) {
        setErrorForm('Indicá con cuánto abonás en efectivo o marcá monto justo.');
        return;
      }
      if (montoEfectivo < total) {
        setErrorForm(`El monto ingresado (${formatearPrecio(montoEfectivo)}) es menor al total (${formatearPrecio(total)}).`);
        return;
      }
    }

    setErrorForm('');
    const mensaje = construirMensajeWhatsApp({
      local,
      items,
      total,
      datos: { nombre, contacto, entrega, direccion, referencias, pago, pagaCon, abonoJusto, notas },
    });
    const url = construirUrlWhatsApp(telefonoDestino, mensaje);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="carrito-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={paso === 'detalle' ? 'Detalle del pedido' : 'Completar pedido'}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrarCarrito();
      }}
    >
      <div className="carrito-panel">
        <header className="carrito-panel__cabecera">
          {paso === 'checkout' ? (
            <button type="button" className="carrito-panel__volver" onClick={() => { setErrorForm(''); setPaso('detalle'); }}>
              ← Volver al pedido
            </button>
          ) : (
            <h2 className="carrito-panel__titulo">Tu pedido</h2>
          )}
          <button type="button" className="carrito-panel__cerrar" onClick={cerrarCarrito} aria-label="Cerrar carrito">
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <div className="carrito-vacio">
            <p>Tu carrito está vacío.</p>
            <button type="button" className="boton boton--oscuro" onClick={cerrarCarrito}>
              Volver al menú
            </button>
          </div>
        ) : paso === 'detalle' ? (
          <>
            <div className="carrito-panel__cuerpo">
              <ul className="carrito-lista" role="list">
                {items.map((item) => (
                  <FilaItemCarrito key={item.clave} item={item} onSumar={incrementarItem} onRestar={decrementarItem} />
                ))}
              </ul>
              <div className="carrito-acciones-lista">
                <button type="button" className="carrito-vaciar" onClick={vaciarCarrito}>
                  Vaciar carrito
                </button>
              </div>
            </div>

            <footer className="carrito-panel__pie">
              <div className="carrito-total-fila">
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
              </div>
              <button type="button" className="boton boton--acento carrito-cta" onClick={() => setPaso('checkout')}>
                Pedir por WhatsApp
              </button>
            </footer>
          </>
        ) : (
          <form className="carrito-form" onSubmit={manejarCompra} noValidate>
            <div className="carrito-panel__cuerpo">
              <div className="carrito-resumen-chip">
                <span>{items.reduce((acc, it) => acc + it.cantidad, 0)} productos</span>
                <strong>Total: {formatearPrecio(total)}</strong>
              </div>

              <fieldset className="carrito-grupo">
                <legend className="carrito-grupo__titulo">Datos del comprador</legend>
                <label className="carrito-campo">
                  <span>Nombre y apellido *</span>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Matias Carabajal"
                    required
                  />
                </label>
                <label className="carrito-campo">
                  <span>Teléfono / WhatsApp de contacto *</span>
                  <input
                    type="tel"
                    value={contacto}
                    onChange={(e) => setContacto(e.target.value)}
                    placeholder="Ej. 11 5555-1234"
                    required
                  />
                </label>
              </fieldset>

              <fieldset className="carrito-grupo">
                <legend className="carrito-grupo__titulo">Forma de entrega</legend>
                <div className="carrito-opciones">
                  <button
                    type="button"
                    className={entrega === 'retiro' ? 'carrito-opcion is-activa' : 'carrito-opcion'}
                    onClick={() => setEntrega('retiro')}
                  >
                    Retiro en local
                  </button>
                  <button
                    type="button"
                    className={entrega === 'envio' ? 'carrito-opcion is-activa' : 'carrito-opcion'}
                    onClick={() => setEntrega('envio')}
                  >
                    Envío a domicilio
                  </button>
                </div>

                {entrega === 'retiro' && local?.direccion && (
                  <p className="carrito-nota-info">Retirás en: <strong>{local.direccion}</strong></p>
                )}

                {entrega === 'envio' && (
                  <div className="carrito-subcampos">
                    <label className="carrito-campo">
                      <span>Dirección de entrega (calle y altura) *</span>
                      <input
                        type="text"
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        placeholder="Ej. Av. Rivadavia 14250"
                        required
                      />
                    </label>
                    <label className="carrito-campo">
                      <span>Piso, depto o referencias de ubicación</span>
                      <input
                        type="text"
                        value={referencias}
                        onChange={(e) => setReferencias(e.target.value)}
                        placeholder="Ej. Timbre B, entre calles..."
                      />
                    </label>
                  </div>
                )}
              </fieldset>

              <fieldset className="carrito-grupo">
                <legend className="carrito-grupo__titulo">Forma de pago</legend>
                <div className="carrito-opciones carrito-opciones--tres">
                  <button
                    type="button"
                    className={pago === 'efectivo' ? 'carrito-opcion is-activa' : 'carrito-opcion'}
                    onClick={() => setPago('efectivo')}
                  >
                    Efectivo
                  </button>
                  <button
                    type="button"
                    className={pago === 'mercadopago' ? 'carrito-opcion is-activa' : 'carrito-opcion'}
                    onClick={() => setPago('mercadopago')}
                  >
                    Link Mercado Pago
                  </button>
                  <button
                    type="button"
                    className={pago === 'transferencia' ? 'carrito-opcion is-activa' : 'carrito-opcion'}
                    onClick={() => setPago('transferencia')}
                  >
                    Transferencia
                  </button>
                </div>

                {pago === 'efectivo' && (
                  <div className="carrito-subcampos">
                    <label className="carrito-check">
                      <input
                        type="checkbox"
                        checked={abonoJusto}
                        onChange={(e) => setAbonoJusto(e.target.checked)}
                      />
                      <span>Abono con el monto justo ({formatearPrecio(total)})</span>
                    </label>
                    {!abonoJusto && (
                      <label className="carrito-campo">
                        <span>¿Con cuánto abonás? *</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={total}
                          value={pagaCon}
                          onChange={(e) => setPagaCon(e.target.value)}
                          placeholder={`Ej. ${Math.ceil(total / 1000) * 1000 + 2000}`}
                        />
                      </label>
                    )}
                    {vuelto > 0 && (
                      <p className="carrito-nota-info">Vuelto a preparar: <strong>{formatearPrecio(vuelto)}</strong></p>
                    )}
                  </div>
                )}

                {pago === 'mercadopago' && (
                  <div className="carrito-caja-datos">
                    <p>Al confirmar la compra te enviamos el pedido por WhatsApp junto con el enlace de pago de <strong>Mercado Pago</strong>.</p>
                    {datosBanco.linkMp && (
                      <a
                        className="boton boton--contorno carrito-btn-mp"
                        href={datosBanco.linkMp}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Abrir link de Mercado Pago
                      </a>
                    )}
                  </div>
                )}

                {pago === 'transferencia' && (
                  <div className="carrito-caja-datos">
                    <p className="carrito-dato-fila">
                      <span>Titular:</span>
                      <strong>{datosBanco.titular}</strong>
                    </p>
                    <p className="carrito-dato-fila">
                      <span>Banco / Billetera:</span>
                      <strong>{datosBanco.banco}</strong>
                    </p>
                    <div className="carrito-dato-copiar">
                      <div>
                        <span>Alias</span>
                        <strong>{datosBanco.alias}</strong>
                      </div>
                      <button
                        type="button"
                        className="carrito-btn-copiar"
                        onClick={() => copiarTexto('alias', datosBanco.alias)}
                      >
                        {copiado === 'alias' ? '¡Alias copiado!' : 'Copiar alias'}
                      </button>
                    </div>
                    <div className="carrito-dato-copiar">
                      <div>
                        <span>CBU / CVU</span>
                        <strong>{datosBanco.cbu}</strong>
                      </div>
                      <button
                        type="button"
                        className="carrito-btn-copiar"
                        onClick={() => copiarTexto('cbu', datosBanco.cbu)}
                      >
                        {copiado === 'cbu' ? '¡Copiado!' : 'Copiar CBU'}
                      </button>
                    </div>
                  </div>
                )}
              </fieldset>

              <label className="carrito-campo">
                <span>Notas adicionales (opcional)</span>
                <input
                  type="text"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  placeholder="Ej. Sin azúcar, cubiertos, etc."
                />
              </label>

              {errorForm && <p className="carrito-error" role="alert">{errorForm}</p>}
            </div>

            <footer className="carrito-panel__pie">
              <div className="carrito-total-fila">
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
              </div>
              <button type="submit" className="boton boton--acento carrito-cta">
                Comprar
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  );
}
