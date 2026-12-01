const express = require('express');
const path = require('path');
const {
  getVariantConfig,
  requireFeature
} = require('./config/variability');
const store = require('./data/store');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

/**
 * Helper para obtener la variante activa en la petición actual.
 * Soporta process.env.APP_VARIANT y también cabecera/query para demostración en vivo.
 */
function resolveRequestConfig(req) {
  const requestedVariant = req.headers['x-app-variant'] || req.query.variant;
  return getVariantConfig(requestedVariant);
}

// ============================================================================
// 1. ENDPOINT DE CONFIGURACIÓN Y VARIABILIDAD
// ============================================================================
app.get('/api/config', (req, res) => {
  try {
    const config = resolveRequestConfig(req);
    return res.json({
      ok: true,
      ...config
    });
  } catch (error) {
    return res.status(400).json({
      ok: false,
      error: 'INVALID_VARIANT',
      message: error.message
    });
  }
});

// ============================================================================
// 2. CARACTERÍSTICAS OBLIGATORIAS (Activas en BÁSICA y PREMIUM)
// ============================================================================

// Característica obligatoria: Inicio de sesión
app.post('/api/login', requireFeature('inicioSesion', 'Inicio de sesión'), (req, res) => {
  const { username } = req.body || {};
  const user = store.getUsers().find((u) => u.username === (username || 'admin'));

  if (!user) {
    return res.status(401).json({
      ok: false,
      message: 'Usuario no encontrado'
    });
  }

  return res.json({
    ok: true,
    variant: req.variantConfig.variant,
    message: `Bienvenido ${user.username} (${req.variantConfig.displayName})`,
    user
  });
});

// Característica obligatoria: Productos
app.get('/api/productos', requireFeature('productos', 'Gestión de productos'), (req, res) => {
  return res.json({
    ok: true,
    variant: req.variantConfig.variant,
    productos: store.getProducts()
  });
});

// Característica obligatoria: Clientes
app.get('/api/clientes', requireFeature('clientes', 'Gestión de clientes'), (req, res) => {
  return res.json({
    ok: true,
    variant: req.variantConfig.variant,
    clientes: store.getClients()
  });
});

// Característica obligatoria: Ventas (Listado y Registro)
app.get('/api/ventas', requireFeature('ventas', 'Registro de ventas'), (req, res) => {
  return res.json({
    ok: true,
    variant: req.variantConfig.variant,
    ventas: store.getSales()
  });
});

app.post('/api/ventas', requireFeature('ventas', 'Registro de ventas'), (req, res) => {
  const { clienteId, productoId, cantidad, codigoDescuento } = req.body || {};
  const config = req.variantConfig;

  const cliente = store.getClients().find((c) => c.id === Number(clienteId));
  const producto = store.getProducts().find((p) => p.id === Number(productoId));
  const qty = Number(cantidad || 1);

  if (!cliente || !producto || qty <= 0) {
    return res.status(400).json({
      ok: false,
      message: 'Datos de venta inválidos (cliente, producto o cantidad).'
    });
  }

  // Si intenta aplicar descuento, verificar si el Feature Flag gestionDescuentos está activo
  let descuentoPorcentaje = 0;
  if (codigoDescuento) {
    if (!config.features.gestionDescuentos) {
      return res.status(403).json({
        ok: false,
        error: 'FEATURE_DISABLED',
        feature: 'gestionDescuentos',
        variant: config.variant,
        message: 'La aplicación de descuentos no está disponible en la Variante Básica.'
      });
    }
    const cupon = store.getCoupons()[String(codigoDescuento).trim().toUpperCase()];
    if (!cupon) {
      return res.status(400).json({
        ok: false,
        message: `El cupón '${codigoDescuento}' no existe.`
      });
    }
    descuentoPorcentaje = cupon.porcentaje;
  }

  const subtotal = Number((producto.precio * qty).toFixed(2));
  const descuentoMonto = Number(((subtotal * descuentoPorcentaje) / 100).toFixed(2));
  const total = Number((subtotal - descuentoMonto).toFixed(2));

  const nuevaVenta = store.addSale({
    id: 300 + store.getSales().length + 1,
    clienteId: cliente.id,
    clienteNombre: cliente.nombre,
    productoId: producto.id,
    productoNombre: producto.nombre,
    cantidad: qty,
    precioUnitario: producto.precio,
    subtotal,
    descuentoPorcentaje,
    descuentoMonto,
    total,
    fecha: new Date().toISOString().slice(0, 10)
  });

  return res.status(201).json({
    ok: true,
    variant: config.variant,
    venta: nuevaVenta
  });
});

// ============================================================================
// 3. CARACTERÍSTICAS OPCIONALES (Habilitadas solo en Variante PREMIUM)
// ============================================================================

// Característica opcional 1: Reportes estadísticos
app.get(
  '/api/reportes',
  requireFeature('reportesEstadisticos', 'Reportes estadísticos'),
  (req, res) => {
    const ventas = store.getSales();
    const totalIngresos = Number(
      ventas.reduce((acc, item) => acc + item.total, 0).toFixed(2)
    );
    const totalDescuentos = Number(
      ventas.reduce((acc, item) => acc + (item.descuentoMonto || 0), 0).toFixed(2)
    );
    const totalTransacciones = ventas.length;
    const ticketPromedio =
      totalTransacciones > 0
        ? Number((totalIngresos / totalTransacciones).toFixed(2))
        : 0;

    return res.json({
      ok: true,
      variant: req.variantConfig.variant,
      reporte: {
        totalTransacciones,
        totalIngresos,
        totalDescuentos,
        ticketPromedio,
        generadoEn: new Date().toISOString()
      }
    });
  }
);

// Característica opcional 2: Gestión de descuentos
app.get(
  '/api/descuentos',
  requireFeature('gestionDescuentos', 'Gestión de descuentos'),
  (req, res) => {
    return res.json({
      ok: true,
      variant: req.variantConfig.variant,
      cupones: Object.values(store.getCoupons())
    });
  }
);

app.post(
  '/api/descuentos/calcular',
  requireFeature('gestionDescuentos', 'Gestión de descuentos'),
  (req, res) => {
    const { subtotal, codigo } = req.body || {};
    const montoBase = Number(subtotal || 0);
    const cupon = store.getCoupons()[String(codigo || '').trim().toUpperCase()];

    if (!cupon || montoBase <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'Cupón inválido o subtotal menor o igual a cero.'
      });
    }

    const ahorro = Number(((montoBase * cupon.porcentaje) / 100).toFixed(2));
    const totalFinal = Number((montoBase - ahorro).toFixed(2));

    return res.json({
      ok: true,
      variant: req.variantConfig.variant,
      calculo: {
        codigo: cupon.codigo,
        porcentaje: cupon.porcentaje,
        subtotal: montoBase,
        ahorro,
        totalFinal
      }
    });
  }
);

// Característica opcional 3: Exportación de reportes
app.get(
  '/api/exportar',
  requireFeature('exportacionReportes', 'Exportación de reportes'),
  (req, res) => {
    const formato = String(req.query.formato || 'csv').toLowerCase();
    const ventas = store.getSales();

    if (formato === 'json') {
      return res.json({
        ok: true,
        variant: req.variantConfig.variant,
        formato: 'JSON',
        totalRegistros: ventas.length,
        datos: ventas
      });
    }

    const headers = 'ID,Fecha,Cliente,Producto,Cantidad,Subtotal,Descuento,Total';
    const rows = ventas.map(
      (v) =>
        `${v.id},${v.fecha},"${v.clienteNombre}","${v.productoNombre}",${v.cantidad},${v.subtotal},${v.descuentoMonto},${v.total}`
    );
    const csvContent = [headers, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    return res.status(200).send(csvContent);
  }
);

module.exports = app;
