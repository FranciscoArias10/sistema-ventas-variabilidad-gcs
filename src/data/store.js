/**
 * Base de datos en memoria compartida por todas las variantes del producto.
 * Demuestra la reutilización de código sin duplicar la lógica ni las entidades.
 */

const initialUsers = [
  { id: 1, username: 'admin', role: 'Administrador', active: true },
  { id: 2, username: 'vendedor1', role: 'Ejecutivo de Ventas', active: true }
];

const initialProducts = [
  { id: 101, nombre: 'Laptop Empresarial Pro 14"', categoria: 'Computación', precio: 850.0, stock: 12 },
  { id: 102, nombre: 'Monitor UltraWide 29"', categoria: 'Periféricos', precio: 240.0, stock: 20 },
  { id: 103, nombre: 'Teclado Mecánico RGB', categoria: 'Accesorios', precio: 65.0, stock: 35 },
  { id: 104, nombre: 'Licencia Antivirus Corporativo', categoria: 'Software', precio: 45.0, stock: 50 }
];

const initialClients = [
  { id: 201, nombre: 'Comercial Andina S.A.', ruc: '0991234567001', ciudad: 'Guayaquil' },
  { id: 202, nombre: 'Importadora Del Pacífico', ruc: '0997654321001', ciudad: 'Milagro' },
  { id: 203, nombre: 'Soluciones Digitales Ecuador', ruc: '1790011223001', ciudad: 'Quito' }
];

const initialSales = [
  {
    id: 301,
    clienteId: 201,
    clienteNombre: 'Comercial Andina S.A.',
    productoId: 101,
    productoNombre: 'Laptop Empresarial Pro 14"',
    cantidad: 2,
    precioUnitario: 850.0,
    subtotal: 1700.0,
    descuentoPorcentaje: 0,
    descuentoMonto: 0,
    total: 1700.0,
    fecha: '2026-11-28'
  },
  {
    id: 302,
    clienteId: 202,
    clienteNombre: 'Importadora Del Pacífico',
    productoId: 102,
    productoNombre: 'Monitor UltraWide 29"',
    cantidad: 3,
    precioUnitario: 240.0,
    subtotal: 720.0,
    descuentoPorcentaje: 0,
    descuentoMonto: 0,
    total: 720.0,
    fecha: '2026-11-29'
  }
];

const discountCoupons = {
  PROMO10: { codigo: 'PROMO10', porcentaje: 10, descripcion: 'Descuento promocional 10%' },
  VIP15: { codigo: 'VIP15', porcentaje: 15, descripcion: 'Descuento clientes corporativos 15%' },
  UNEMI20: { codigo: 'UNEMI20', porcentaje: 20, descripcion: 'Convenio especial 20%' }
};

let salesData = [...initialSales];

function resetStore() {
  salesData = [...initialSales];
}

function getUsers() {
  return initialUsers;
}

function getProducts() {
  return initialProducts;
}

function getClients() {
  return initialClients;
}

function getSales() {
  return salesData;
}

function addSale(newSale) {
  salesData.push(newSale);
  return newSale;
}

function getCoupons() {
  return discountCoupons;
}

module.exports = {
  resetStore,
  getUsers,
  getProducts,
  getClients,
  getSales,
  addSale,
  getCoupons
};
