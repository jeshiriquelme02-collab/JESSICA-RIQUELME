// Datos de referencia compartidos con el frontend vía GET /api/meta

export const CATEGORIES = [
  { id: 'mujer', label: 'Mujer', icon: '👗' },
  { id: 'hombre', label: 'Hombre', icon: '👔' },
  { id: 'ninos', label: 'Niños', icon: '🧸' },
  { id: 'calzados', label: 'Calzados', icon: '👟' },
  { id: 'accesorios', label: 'Accesorios', icon: '👜' },
  { id: 'electronica', label: 'Electrónica', icon: '📱' },
  { id: 'hogar', label: 'Hogar', icon: '🛋️' },
  { id: 'deportes', label: 'Deportes', icon: '⚽' },
  { id: 'libros', label: 'Libros y juegos', icon: '📚' },
  { id: 'otros', label: 'Otros', icon: '📦' },
];

export const CONDITIONS = [
  { id: 'nuevo_etiqueta', label: 'Nuevo con etiqueta' },
  { id: 'nuevo', label: 'Nuevo sin etiqueta' },
  { id: 'muy_bueno', label: 'Muy bueno' },
  { id: 'bueno', label: 'Bueno' },
  { id: 'aceptable', label: 'Aceptable' },
];

export const STATUSES = [
  { id: 'available', label: 'Disponible' },
  { id: 'reserved', label: 'Reservado' },
  { id: 'sold', label: 'Vendido' },
];

export const CITIES = [
  'Asunción',
  'Areguá',
  'Caacupé',
  'Caaguazú',
  'Capiatá',
  'Ciudad del Este',
  'Concepción',
  'Coronel Oviedo',
  'Encarnación',
  'Fernando de la Mora',
  'Hernandarias',
  'Itauguá',
  'Lambaré',
  'Limpio',
  'Luque',
  'Mariano Roque Alonso',
  'Ñemby',
  'Pedro Juan Caballero',
  'Pilar',
  'Presidente Franco',
  'San Antonio',
  'San Bernardino',
  'San Lorenzo',
  'Villa Elisa',
  'Villarrica',
  'Otra ciudad',
];

// Talles predeterminados. Cada grupo es una lista corta que se muestra en el formulario de venta.
const range = (from, to, step = 1, prefix = '') => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => `${prefix}${from + i * step}`);

export const SIZE_GROUPS = [
  { id: 'letras', label: 'Ropa (letras)', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Talle único'] },
  { id: 'pantalon_mujer', label: 'Pantalón / jean (números)', sizes: range(34, 50, 2, 'Pantalón ') },
  { id: 'pantalon_hombre', label: 'Pantalón / jean (números)', sizes: range(36, 54, 2, 'Pantalón ') },
  { id: 'calzado', label: 'Calzado', sizes: range(34, 47, 1, 'Calzado ') },
  { id: 'ninos_ropa', label: 'Ropa de niños (edad)', sizes: ['0-3 meses', '3-6 meses', '6-9 meses', '9-12 meses', '12-18 meses', '18-24 meses', '2 años', '3 años', '4 años', '5 años', '6 años', '7 años', '8 años', '10 años', '12 años', '14 años', '16 años'] },
  { id: 'ninos_calzado', label: 'Calzado de niños', sizes: range(16, 33, 1, 'Calzado ') },
];

// Qué listas de talles se ofrecen según la categoría (las demás categorías no llevan talle)
export const SIZE_GROUPS_BY_CATEGORY = {
  mujer: ['letras', 'pantalon_mujer', 'calzado'],
  hombre: ['letras', 'pantalon_hombre', 'calzado'],
  ninos: ['ninos_ropa', 'ninos_calzado', 'letras'],
  calzados: ['calzado', 'ninos_calzado'],
  accesorios: ['letras'],
  deportes: ['letras', 'calzado', 'ninos_ropa'],
};

// Marcas que se ven en Paraguay (ropa, calzado y deportes). Si no está, se escribe a mano.
export const BRANDS = [
  'Shein', 'Nike', 'Adidas', 'Puma', 'Zara', 'H&M', 'Levi\'s', 'Lacoste', 'Tommy Hilfiger', 'Calvin Klein',
  'Ralph Lauren', 'Reebok', 'Converse', 'Vans', 'New Balance', 'Fila', 'Under Armour', 'Skechers', 'Umbro',
  'Topper', 'Kappa', 'Lotto', 'Mizuno', 'Olympikus', 'Penalty', 'Kenner', 'Havaianas', 'Ipanema', 'Melissa',
  'Vizzano', 'Azaleia', 'Arezzo', 'Hering', 'Renner', 'Riachuelo', 'C&A', 'Marisa', 'Colcci', 'Farm', 'Malwee',
  'Lupo', 'Forever 21', 'Mango', 'Bershka', 'Pull&Bear', 'Stradivarius', 'Gap', 'Old Navy', 'Uniqlo',
  'Victoria\'s Secret', 'Guess', 'Diesel', 'Wrangler', 'Lee', 'Nautica', 'Polo', 'Quiksilver', 'Billabong',
  'Rusty', 'Mormaii', 'Cheeky', 'Mimo & Co', 'Carter\'s', 'OshKosh', 'Chicco', 'Gymboree', 'Cat', 'Timberland',
  'Dr. Martens', 'Crocs', 'The North Face', 'Columbia', 'Champion', 'Hollister', 'American Eagle',
  'Abercrombie & Fitch', 'Michael Kors', 'Coach', 'Tous', 'Pandora', 'Swarovski',
];
