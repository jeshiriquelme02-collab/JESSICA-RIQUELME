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
  { id: 'vehiculos', label: 'Vehículos', icon: '🚗' },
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
  { id: 'anio', label: 'Año', sizes: [...range(2026, 2010, -1), 'Anterior a 2010'] },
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
  vehiculos: ['anio'],
};

// En vehículos el "talle" es el año
export const SIZE_LABELS = { vehiculos: 'Año' };

// Estados que se ofrecen en vez de la lista general (un auto no es "nuevo con etiqueta")
export const CONDITIONS_BY_CATEGORY = {
  vehiculos: [
    { id: 'nuevo', label: '0 km' },
    { id: 'muy_bueno', label: 'Muy bueno' },
    { id: 'bueno', label: 'Bueno' },
    { id: 'aceptable', label: 'Aceptable' },
  ],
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
  'Toyota', 'Nissan', 'Hyundai', 'Kia', 'Honda', 'Suzuki', 'Chevrolet', 'Volkswagen', 'Ford', 'Mitsubishi', 'Mazda',
  'Renault', 'Fiat', 'Peugeot', 'Jeep', 'BMW', 'Mercedes-Benz', 'Audi', 'Yamaha', 'Kenton', 'Haojue', 'Zanella', 'Bajaj',
];

// Ayudas para publicar con pocos toques: qué es el artículo, marcas más comunes por categoría
// y frases listas para la descripción.
export const ITEM_TYPES = {
  mujer: ['Vestido', 'Remera', 'Blusa', 'Pantalón', 'Jean', 'Pollera', 'Short', 'Campera', 'Buzo', 'Conjunto', 'Camisa', 'Body', 'Abrigo'],
  hombre: ['Remera', 'Camisa', 'Pantalón', 'Jean', 'Bermuda', 'Short', 'Campera', 'Buzo', 'Camiseta de fútbol', 'Traje'],
  ninos: ['Body', 'Vestido', 'Conjunto', 'Remera', 'Pantalón', 'Short', 'Campera', 'Buzo', 'Pijama', 'Mameluco', 'Zapatillas'],
  calzados: ['Zapatillas', 'Sandalias', 'Zapatos', 'Botas', 'Ojotas', 'Tacos', 'Botines', 'Mocasines'],
  accesorios: ['Cartera', 'Mochila', 'Bolso', 'Billetera', 'Cinturón', 'Reloj', 'Lentes de sol', 'Gorra', 'Joyas', 'Pañuelo'],
  electronica: ['Celular', 'Auriculares', 'Tablet', 'Notebook', 'Parlante', 'Cargador', 'Consola', 'Cámara', 'Smartwatch'],
  hogar: ['Sillón', 'Mesa', 'Silla', 'Lámpara', 'Cortinas', 'Vajilla', 'Ventilador', 'Heladera', 'Cuadro', 'Colchón'],
  deportes: ['Pelota', 'Bicicleta', 'Camiseta', 'Zapatillas deportivas', 'Raqueta de pádel', 'Mancuernas', 'Patines', 'Guantes'],
  vehiculos: ['Auto', 'Camioneta', 'Moto', 'Utilitario', 'Camión', 'Cuatriciclo', 'Repuestos', 'Accesorios para auto'],
  libros: ['Libro', 'Colección de libros', 'Juego de mesa', 'Rompecabezas', 'Videojuego', 'Cómic'],
};

export const TOP_BRANDS = {
  mujer: ['Shein', 'Zara', 'H&M', 'Nike', 'Adidas', 'Mango', 'Forever 21', 'Levi\'s', 'Hering', 'Puma', 'Bershka', 'Renner'],
  hombre: ['Nike', 'Adidas', 'Puma', 'Zara', 'Levi\'s', 'Lacoste', 'Tommy Hilfiger', 'Polo', 'H&M', 'Shein', 'Hering', 'Wrangler'],
  ninos: ['Carter\'s', 'Cheeky', 'Zara', 'Nike', 'Adidas', 'Puma', 'Shein', 'H&M', 'Chicco', 'OshKosh', 'Mimo & Co'],
  calzados: ['Nike', 'Adidas', 'Puma', 'Vizzano', 'Havaianas', 'Converse', 'Vans', 'New Balance', 'Skechers', 'Fila', 'Crocs', 'Azaleia'],
  accesorios: ['Michael Kors', 'Guess', 'Coach', 'Pandora', 'Swarovski', 'Tous', 'Shein', 'Zara', 'Nike', 'Adidas'],
  deportes: ['Nike', 'Adidas', 'Puma', 'Umbro', 'Topper', 'Fila', 'Under Armour', 'Kappa', 'Reebok', 'Mizuno'],
  vehiculos: ['Toyota', 'Nissan', 'Hyundai', 'Kia', 'Honda', 'Suzuki', 'Chevrolet', 'Volkswagen', 'Ford', 'Mitsubishi', 'Mazda', 'Renault', 'Fiat', 'Peugeot', 'Jeep', 'BMW', 'Mercedes-Benz', 'Yamaha', 'Kenton', 'Haojue'],
  electronica: ['Samsung', 'Apple', 'Xiaomi', 'Motorola', 'Sony', 'JBL', 'LG', 'Huawei'],
};

export const DESCRIPTION_PHRASES_BY_CATEGORY = {
  vehiculos: [
    'Papeles al día.', 'Único dueño.', 'Service al día.', 'Nafta.', 'Diésel.', 'Automático.', 'Mecánico.',
    'Aire acondicionado.', 'Se puede ver y probar.', 'Precio conversable.', 'Escribime y coordinamos.',
  ],
};

export const DESCRIPTION_PHRASES = [
  'Usado una sola vez.',
  'Como nuevo, sin detalles.',
  'Lavado y listo para usar.',
  'Tiene un detalle chico, se ve en las fotos.',
  'Se puede probar antes de comprar.',
  'Entrego en mano.',
  'Precio conversable.',
  'Escribime y te cuento más.',
];
