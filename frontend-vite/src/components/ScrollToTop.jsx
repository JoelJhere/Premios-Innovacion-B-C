import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Cada vez que la ruta cambia, enviamos la ventana a la coordenada X:0, Y:0 (Arriba)
    window.scrollTo(0, 0);
  }, [pathname]);

  return null; // Este componente es invisible, solo hace el trabajo sucio en segundo plano
}