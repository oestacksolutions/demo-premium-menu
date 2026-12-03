import { useState } from 'react'
import { useCarrito } from '../carrito/useCarrito'
import { traducirEtiqueta } from '../i18n/traducciones'
import { useIdioma } from '../i18n/useIdioma'
import { useTextoTraducido } from '../i18n/useTextoTraducido'
import { etiquetasDeProducto } from '../lib/etiquetas'
import { imagenProducto, PROPORCION_PRODUCTO } from '../lib/imagenes'
import { resumenPrecio } from '../lib/precios'
import { useAparecer } from '../lib/useAparecer'
import Precio from './Precio'

const TAMANOS = '(min-width: 1024px) 8rem, (min-width: 768px) 7.5rem, 6.5rem'
const TAMANOS_COMPACTA = '(min-width: 768px) 11rem, 8rem'

function ControlCantidad({ clave, producto, varianteNombre, precio, mini = false }) {
  const { items, agregarItem, incrementarItem, decrementarItem } = useCarrito()
  const existente = items.find((it) => it.clave === clave)

  if (existente) {
    return (
      <div className={mini ? 'carrito-stepper carrito-stepper--tarjeta' : 'carrito-stepper'}>
        <button type="button" className="carrito-stepper__btn" onClick={() => decrementarItem(clave)} aria-label="Quitar uno">
          −
        </button>
        <span className="carrito-stepper__cant">{existente.cantidad}</span>
        <button type="button" className="carrito-stepper__btn" onClick={() => incrementarItem(clave)} aria-label="Agregar uno">
          +
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      className={mini ? 'btn-agregar btn-agregar--mini' : 'btn-agregar'}
      onClick={() =>
        agregarItem({
          clave,
          productoId: producto.id,
          nombre: producto.nombre,
          variante: varianteNombre || '',
          precio,
        })
      }
    >
      + Agregar
    </button>
  )
}

function VarianteOpcion({ producto, variante, seleccionada, onSeleccionar }) {
  const { items } = useCarrito()
  const nombre = useTextoTraducido(variante.nombre)
  const clave = `${producto.id}:${variante.nombre}`
  const enCarrito = items.find((it) => it.clave === clave)?.cantidad || 0

  return (
    <li className="variante">
      <button
        type="button"
        className={seleccionada ? 'variante__opcion is-activa' : 'variante__opcion'}
        aria-pressed={seleccionada}
        onClick={onSeleccionar}
      >
        <span className="variante__radio" aria-hidden="true" />
        <span className="variante__nombre">{nombre}</span>
        {enCarrito > 0 && <span className="variante__badge">×{enCarrito}</span>}
        <span className="variante__precio">
          <span className="solo-lectores">, </span>
          <Precio valor={variante.precio} />
        </span>
      </button>
    </li>
  )
}

export default function TarjetaProducto({ producto, compacta = false, prioridad = false }) {
  const ref = useAparecer()
  const { idioma, t } = useIdioma()
  const [indiceVariante, setIndiceVariante] = useState(0)
  const nombre = useTextoTraducido(producto.nombre)
  const descripcion = useTextoTraducido(producto.descripcion)
  const imagen = imagenProducto(producto.imagen_url)
  const etiquetas = etiquetasDeProducto(producto)
  const { variantes, desde, hayRango } = resumenPrecio(producto)
  const tieneVariantes = variantes.length > 0
  const listaDeVariantes = !compacta && tieneVariantes
  const varianteCompacta = tieneVariantes ? (variantes.find((v) => v.precio === desde) || variantes[0]) : null
  const varianteActiva = listaDeVariantes ? (variantes[indiceVariante] || variantes[0]) : varianteCompacta
  const puedeAgregar = producto.disponible && (tieneVariantes ? varianteActiva?.precio !== null : desde !== null)

  const clases = ['tarjeta']
  if (compacta) clases.push('tarjeta--compacta')
  else clases.push('aparece')
  if (!producto.disponible) clases.push('tarjeta--no-disponible')

  return (
    <li ref={ref} className={clases.join(' ')}>
      {imagen && (
        <div className="tarjeta__imagen">
          <img
            src={imagen.src}
            srcSet={imagen.srcSet}
            sizes={imagen.srcSet ? (compacta ? TAMANOS_COMPACTA : TAMANOS) : undefined}
            alt={nombre}
            width={PROPORCION_PRODUCTO.ancho}
            height={PROPORCION_PRODUCTO.alto}
            loading={prioridad ? 'eager' : 'lazy'}
            fetchPriority={prioridad ? 'high' : 'low'}
            decoding="async"
          />
        </div>
      )}
      <div className="tarjeta__cuerpo">
        <div className="tarjeta__cabecera">
          <h3 className="tarjeta__nombre">{nombre}</h3>
          {!listaDeVariantes && desde !== null && (
            <p className="tarjeta__precio">
              <Precio valor={desde} desde={compacta && hayRango} />
            </p>
          )}
        </div>
        {!producto.disponible && <p className="tarjeta__aviso">{t('noDisponible')}</p>}
        {listaDeVariantes && (
          <ul className="variantes" role="list" aria-label={t('opcionesYPrecios')}>
            {variantes.map((variante, indice) => (
              <VarianteOpcion
                key={`${indice}-${variante.nombre}`}
                producto={producto}
                variante={variante}
                seleccionada={indice === indiceVariante}
                onSeleccionar={() => setIndiceVariante(indice)}
              />
            ))}
          </ul>
        )}
        {!compacta && descripcion && <p className="tarjeta__descripcion">{descripcion}</p>}
        {!compacta && etiquetas.length > 0 && (
          <ul className="etiquetas" aria-label={t('etiquetas')} role="list">
            {etiquetas.map((etiqueta) => (
              <li key={etiqueta.clave} className={`etiqueta etiqueta--${etiqueta.tono}`}>
                {traducirEtiqueta(etiqueta, idioma)}
              </li>
            ))}
          </ul>
        )}
        {puedeAgregar && (
          <div className="tarjeta__agregar-wrap">
            {tieneVariantes && varianteActiva ? (
              <ControlCantidad
                clave={`${producto.id}:${varianteActiva.nombre}`}
                producto={producto}
                varianteNombre={varianteActiva.nombre}
                precio={varianteActiva.precio}
                mini={compacta}
              />
            ) : (
              <ControlCantidad clave={String(producto.id)} producto={producto} precio={desde} mini={compacta} />
            )}
          </div>
        )}
      </div>
    </li>
  )
}
