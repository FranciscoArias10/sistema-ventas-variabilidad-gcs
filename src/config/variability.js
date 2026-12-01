const variantsConfig = require('../../config/variants.json');

/**
 * Obtiene el nombre de la variante solicitada desde argumentos CLI,
 * variable de entorno APP_VARIANT o valor por defecto (BASICA).
 */
function resolveVariantName(overrideVariant) {
  if (overrideVariant) {
    return String(overrideVariant).trim().toUpperCase();
  }
  const cliArg = process.argv.find((arg) => arg.startsWith('--variant='));
  if (cliArg) {
    return cliArg.split('=')[1].trim().toUpperCase();
  }
  if (process.env.APP_VARIANT) {
    return String(process.env.APP_VARIANT).trim().toUpperCase();
  }
  return 'BASICA';
}

/**
 * Valida automáticamente que una configuración de variante cumpla con el
 * Modelo de Características (Feature Model):
 * 1. La variante debe existir en el catálogo.
 * 2. Todas las características obligatorias deben estar activas (true).
 * 3. Todas las relaciones de dependencia (requires) de características opcionales
 *    activas deben cumplirse.
 */
function validateVariantConfiguration(variantName, customFeatures = null) {
  const normalizedName = String(variantName || '').trim().toUpperCase();
  const variantDef = variantsConfig.variants[normalizedName];

  if (!variantDef && !customFeatures) {
    return {
      valid: false,
      variant: normalizedName,
      errors: [`La variante '${normalizedName}' no está definida en config/variants.json.`]
    };
  }

  const features = customFeatures || variantDef.features;
  const errors = [];

  // 1. Verificar características obligatorias
  for (const mandatoryFeature of variantsConfig.featureModel.mandatory) {
    if (features[mandatoryFeature.key] !== true) {
      errors.push(
        `Característica obligatoria '${mandatoryFeature.name}' (${mandatoryFeature.key}) debe estar habilitada.`
      );
    }
  }

  // 2. Verificar restricciones de dependencia en características opcionales
  for (const optionalFeature of variantsConfig.featureModel.optional) {
    if (features[optionalFeature.key] === true && Array.isArray(optionalFeature.requires)) {
      for (const requiredKey of optionalFeature.requires) {
        if (features[requiredKey] !== true) {
          errors.push(
            `La característica opcional '${optionalFeature.name}' (${optionalFeature.key}) requiere que '${requiredKey}' esté habilitada.`
          );
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    variant: normalizedName,
    errors
  };
}

/**
 * Obtiene la configuración completa de la variante activa y valida su integridad.
 */
function getVariantConfig(overrideVariant) {
  const variantName = resolveVariantName(overrideVariant);
  const validation = validateVariantConfiguration(variantName);

  if (!validation.valid) {
    throw new Error(
      `Configuración de variabilidad inválida para '${variantName}': ${validation.errors.join(' | ')}`
    );
  }

  const variantDef = variantsConfig.variants[variantName];
  return {
    productName: variantsConfig.productName,
    variant: variantDef.code,
    displayName: variantDef.displayName,
    description: variantDef.description,
    features: { ...variantDef.features },
    featureModel: variantsConfig.featureModel
  };
}

/**
 * Verifica si una característica específica (Feature Flag) está habilitada.
 */
function isFeatureEnabled(featureKey, overrideVariant) {
  const config = getVariantConfig(overrideVariant);
  return Boolean(config.features[featureKey]);
}

/**
 * Middleware Express para proteger rutas según Feature Flags de la variante activa.
 */
function requireFeature(featureKey, featureLabel) {
  return (req, res, next) => {
    const requestedVariant = req.headers['x-app-variant'] || req.query.variant;
    const config = getVariantConfig(requestedVariant);

    if (!config.features[featureKey]) {
      return res.status(403).json({
        ok: false,
        error: 'FEATURE_DISABLED',
        feature: featureKey,
        variant: config.variant,
        message: `La funcionalidad '${featureLabel || featureKey}' no está habilitada en la ${config.displayName}. Actualice a la Variante PREMIUM.`
      });
    }

    req.variantConfig = config;
    return next();
  };
}

module.exports = {
  resolveVariantName,
  validateVariantConfiguration,
  getVariantConfig,
  isFeatureEnabled,
  requireFeature,
  variantsConfig
};
