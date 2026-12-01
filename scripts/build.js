const fs = require('fs');
const path = require('path');
const { getVariantConfig, variantsConfig } = require('../src/config/variability');

const distDir = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const buildMetadata = {
  productName: variantsConfig.productName,
  version: require('../package.json').version,
  buildTimestamp: new Date().toISOString(),
  supportedVariants: {
    BASICA: getVariantConfig('BASICA'),
    PREMIUM: getVariantConfig('PREMIUM')
  }
};

fs.writeFileSync(
  path.join(distDir, 'build-manifest.json'),
  JSON.stringify(buildMetadata, null, 2),
  'utf8'
);

console.log('✅ Artefacto construido exitosamente en dist/build-manifest.json');
