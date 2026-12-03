import { useCarrito } from '../carrito/useCarrito.js';
import { useIdioma } from '../i18n/useIdioma.js';
import { formatearPrecio } from '../lib/precios.js';

export default function CarritoFlotante() {
  const { cantidadTotal, total, abrirCarrito } = useCarrito();
  const { t } = useIdioma();

  if (cantidadTotal === 0) return null;

  return (
    <div className="carrito-flotante-wrap">
      <button type="button" className="carrito-flotante" onClick={abrirCarrito}>
        <span className="carrito-flotante__badge">{cantidadTotal}</span>
        <span className="carrito-flotante__texto">
          {cantidadTotal === 1 ? `1 ${t('producto')}` : `${cantidadTotal} ${t('productos')}`}
        </span>
        <span className="carrito-flotante__total">Total: {formatearPrecio(total)}</span>
      </button>
    </div>
  );
}
