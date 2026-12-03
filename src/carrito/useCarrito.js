import { useContext } from 'react';
import { ContextoCarrito } from './contextoCarrito.js';

export function useCarrito() {
  return useContext(ContextoCarrito);
}
