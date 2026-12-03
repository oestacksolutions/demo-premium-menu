import { createContext } from 'react';

export const ContextoCarrito = createContext({
  items: [],
  abierto: false,
  cantidadTotal: 0,
  total: 0,
  abrirCarrito: () => {},
  cerrarCarrito: () => {},
  agregarItem: () => {},
  incrementarItem: () => {},
  decrementarItem: () => {},
  vaciarCarrito: () => {},
});
