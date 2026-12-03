import * as coreConfig from '@notention/core/config';

export const { isMac, MOD_LABEL, ALT_LABEL, modShortcut } = coreConfig;

export const altShortcut = (key: string): string => `${ALT_LABEL}+${key}`;
