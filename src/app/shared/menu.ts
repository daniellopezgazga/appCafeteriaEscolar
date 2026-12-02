export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

/** Secciones de la aplicación: las usan el menú lateral y la pantalla de inicio. */
export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Resumen de la aplicación', url: '/home', icono: 'home-outline' },
  { titulo: 'Promociones', descripcion: 'Ofertas y avisos de la cafetería', url: '/promociones', icono: 'pricetag-outline' },
  { titulo: 'Clientes', descripcion: 'Alumnos y docentes registrados', url: '/clientes', icono: 'people-outline' },
  { titulo: 'Productos', descripcion: 'Menú, precios y disponibilidad', url: '/productos', icono: 'fast-food-outline' },
  { titulo: 'Pedidos', descripcion: 'Registro y entrega de pedidos', url: '/pedidos', icono: 'receipt-outline' },
];
