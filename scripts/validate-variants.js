const {
  validateVariantConfiguration,
  variantsConfig
} = require('../src/config/variability');

console.log('==============================================================');
console.log('🔍 VALIDACIÓN AUTOMATIZADA DEL MODELO DE CARACTERÍSTICAS');
console.log('==============================================================');

let hasErrors = false;

for (const variantKey of Object.keys(variantsConfig.variants)) {
  const result = validateVariantConfiguration(variantKey);
  const features = variantsConfig.variants[variantKey].features;
  console.log(`\n📌 Variante: ${variantKey} (${variantsConfig.variants[variantKey].displayName})`);
  console.log(`   Características activas:`, JSON.stringify(features));

  if (result.valid) {
    console.log(`   ✅ Estado: VÁLIDA (Cumple características obligatorias y restricciones)`);
  } else {
    hasErrors = true;
    console.error(`   ❌ Estado: INVÁLIDA ->`, result.errors);
  }
}

if (hasErrors) {
  process.exit(1);
}

console.log('\n✅ Todas las variantes cumplen el Modelo de Características sin duplicar código.');
