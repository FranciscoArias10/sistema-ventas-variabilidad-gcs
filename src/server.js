const app = require('./app');
const { getVariantConfig } = require('./config/variability');

const PORT = process.env.PORT || 3000;
const activeConfig = getVariantConfig();

app.listen(PORT, () => {
  console.log('==============================================================');
  console.log(`🚀 ${activeConfig.productName}`);
  console.log(`📌 Variante activa : ${activeConfig.displayName} (${activeConfig.variant})`);
  console.log(`🌐 Servidor activo : http://localhost:${PORT}`);
  console.log('📊 Feature Flags   :', JSON.stringify(activeConfig.features));
  console.log('==============================================================');
});
