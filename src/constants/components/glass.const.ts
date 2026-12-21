import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

const GLASS_AVAILABLE: boolean = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

export { GLASS_AVAILABLE };
