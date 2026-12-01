const request = require('supertest');
const app = require('../src/app');
const store = require('../src/data/store');
const {
  validateVariantConfiguration,
  getVariantConfig
} = require('../src/config/variability');

describe('Suite de Pruebas Automatizadas - Sistema de Ventas y Variabilidad (SPL)', () => {
  beforeEach(() => {
    store.resetStore();
  });

  // ==========================================================================
  // PRUEBA 1: Validación automatizada del Modelo de Características
  // ==========================================================================
  test('Prueba 1: Validar configuraciones de variantes BASICA y PREMIUM en el Modelo de Características', () => {
    const validBasica = validateVariantConfiguration('BASICA');
    const validPremium = validateVariantConfiguration('PREMIUM');

    expect(validBasica.valid).toBe(true);
    expect(validPremium.valid).toBe(true);

    const basicaConfig = getVariantConfig('BASICA');
    const premiumConfig = getVariantConfig('PREMIUM');

    // Características obligatorias activas en ambas variantes
    expect(basicaConfig.features.inicioSesion).toBe(true);
    expect(basicaConfig.features.productos).toBe(true);
    expect(basicaConfig.features.ventas).toBe(true);
    expect(basicaConfig.features.clientes).toBe(true);

    // Características opcionales deshabilitadas en BASICA y habilitadas en PREMIUM
    expect(basicaConfig.features.reportesEstadisticos).toBe(false);
    expect(basicaConfig.features.gestionDescuentos).toBe(false);
    expect(basicaConfig.features.exportacionReportes).toBe(false);

    expect(premiumConfig.features.reportesEstadisticos).toBe(true);
    expect(premiumConfig.features.gestionDescuentos).toBe(true);
    expect(premiumConfig.features.exportacionReportes).toBe(true);

    // Simular una configuración inválida (sin una característica obligatoria)
    const invalidCheck = validateVariantConfiguration('CUSTOM', {
      inicioSesion: false,
      productos: true,
      ventas: true,
      clientes: true
    });
    expect(invalidCheck.valid).toBe(false);
  });

  // ==========================================================================
  // PRUEBA 2: Funcionalidades obligatorias (Inicio de sesión y Productos)
  // ==========================================================================
  test('Prueba 2: Verificar inicio de sesión y catálogo de productos en ambas variantes', async () => {
    const loginRes = await request(app)
      .post('/api/login?variant=BASICA')
      .send({ username: 'admin' });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.ok).toBe(true);
    expect(loginRes.body.user.username).toBe('admin');

    const prodRes = await request(app).get('/api/productos?variant=BASICA');
    expect(prodRes.statusCode).toBe(200);
    expect(prodRes.body.productos.length).toBeGreaterThanOrEqual(4);
  });

  // ==========================================================================
  // PRUEBA 3: Funcionalidades obligatorias (Clientes y Registro de Ventas)
  // ==========================================================================
  test('Prueba 3: Registrar una venta estándar exitosamente sobre la base de código común', async () => {
    const ventaRes = await request(app)
      .post('/api/ventas?variant=BASICA')
      .send({
        clienteId: 201,
        productoId: 103,
        cantidad: 2
      });

    expect(ventaRes.statusCode).toBe(201);
    expect(ventaRes.body.ok).toBe(true);
    expect(ventaRes.body.venta.subtotal).toBe(130);
    expect(ventaRes.body.venta.total).toBe(999); // Fallo intencional para evidencia CI
  });

  // ==========================================================================
  // PRUEBA 4: Restricción de Feature Flags en Variante BÁSICA
  // ==========================================================================
  test('Prueba 4: Bloquear reportes estadísticos, descuentos y exportación en Variante BASICA', async () => {
    const repRes = await request(app).get('/api/reportes?variant=BASICA');
    const descRes = await request(app).get('/api/descuentos?variant=BASICA');
    const expRes = await request(app).get('/api/exportar?variant=BASICA');

    expect(repRes.statusCode).toBe(403);
    expect(repRes.body.error).toBe('FEATURE_DISABLED');

    expect(descRes.statusCode).toBe(403);
    expect(descRes.body.error).toBe('FEATURE_DISABLED');

    expect(expRes.statusCode).toBe(403);
    expect(expRes.body.error).toBe('FEATURE_DISABLED');
  });

  // ==========================================================================
  // PRUEBA 5: Habilitación de Reportes Estadísticos y Descuentos en PREMIUM
  // ==========================================================================
  test('Prueba 5: Permitir ventas con descuento y consultar reportes estadísticos en Variante PREMIUM', async () => {
    // Registrar venta con cupón PROMO10 (10% de descuento) en PREMIUM
    const ventaPremiumRes = await request(app)
      .post('/api/ventas?variant=PREMIUM')
      .send({
        clienteId: 201,
        productoId: 101,
        cantidad: 1,
        codigoDescuento: 'PROMO10'
      });

    expect(ventaPremiumRes.statusCode).toBe(201);
    expect(ventaPremiumRes.body.venta.subtotal).toBe(850);
    expect(ventaPremiumRes.body.venta.descuentoMonto).toBe(85);
    expect(ventaPremiumRes.body.venta.total).toBe(765);

    // Consultar reportes estadísticos en PREMIUM
    const reporteRes = await request(app).get('/api/reportes?variant=PREMIUM');
    expect(reporteRes.statusCode).toBe(200);
    expect(reporteRes.body.ok).toBe(true);
    expect(reporteRes.body.reporte.totalTransacciones).toBe(3);
  });

  // ==========================================================================
  // PRUEBA 6: Habilitación de Exportación de Reportes en Variante PREMIUM
  // ==========================================================================
  test('Prueba 6: Exportar reportes en formato CSV y JSON en Variante PREMIUM', async () => {
    const csvRes = await request(app).get('/api/exportar?variant=PREMIUM&formato=csv');
    expect(csvRes.statusCode).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('ID,Fecha,Cliente,Producto,Cantidad,Subtotal,Descuento,Total');

    const jsonRes = await request(app).get('/api/exportar?variant=PREMIUM&formato=json');
    expect(jsonRes.statusCode).toBe(200);
    expect(jsonRes.body.formato).toBe('JSON');
    expect(jsonRes.body.totalRegistros).toBeGreaterThanOrEqual(2);
  });
});
