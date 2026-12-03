import { useCallback, useEffect, useMemo, useState } from 'react';
import { ContextoCarrito } from './contextoCarrito.js';

function claveStorage(slug) {
  return `oestack_carrito_${slug || 'demo'}`;
}

function leerCarrito(slug) {
  try {
    const raw = window.localStorage.getItem(claveStorage(slug));
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ProveedorCarrito({ slug, children }) {
  const [items, setItems] = useState(() => leerCarrito(slug));
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(claveStorage(slug), JSON.stringify(items));
    } catch {
      // Sin acceso a localStorage
    }
  }, [slug, items]);

  const agregarItem = useCallback((nuevo) => {
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.clave === nuevo.clave);
      if (idx >= 0) {
        const copia = [...prev];
        copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + 1 };
        return copia;
      }
      return [...prev, { ...nuevo, cantidad: 1 }];
    });
  }, []);

  const incrementarItem = useCallback((clave) => {
    setItems((prev) =>
      prev.map((it) => (it.clave === clave ? { ...it, cantidad: it.cantidad + 1 } : it))
    );
  }, []);

  const decrementarItem = useCallback((clave) => {
    setItems((prev) =>
      prev
        .map((it) => (it.clave === clave ? { ...it, cantidad: it.cantidad - 1 } : it))
        .filter((it) => it.cantidad > 0)
    );
  }, []);

  const vaciarCarrito = useCallback(() => {
    setItems([]);
  }, []);

  const abrirCarrito = useCallback(() => setAbierto(true), []);
  const cerrarCarrito = useCallback(() => setAbierto(false), []);

  const resumen = useMemo(() => {
    let cantidadTotal = 0;
    let total = 0;
    for (const it of items) {
      cantidadTotal += it.cantidad;
      total += (Number(it.precio) || 0) * it.cantidad;
    }
    return { cantidadTotal, total };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      abierto,
      cantidadTotal: resumen.cantidadTotal,
      total: resumen.total,
      abrirCarrito,
      cerrarCarrito,
      agregarItem,
      incrementarItem,
      decrementarItem,
      vaciarCarrito,
    }),
    [items, abierto, resumen, abrirCarrito, cerrarCarrito, agregarItem, incrementarItem, decrementarItem, vaciarCarrito]
  );

  return <ContextoCarrito.Provider value={value}>{children}</ContextoCarrito.Provider>;
}
