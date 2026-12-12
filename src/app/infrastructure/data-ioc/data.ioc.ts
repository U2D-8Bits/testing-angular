import { EnvironmentProviders, Provider } from '@angular/core';
import { PRODUCTO_FINANCIERO_IOC } from './producto-financiero';
/**
 * Conjunto principal de providers
 */
export const DATA_IOC: (Provider | EnvironmentProviders)[] = [...PRODUCTO_FINANCIERO_IOC];
