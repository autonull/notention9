/**
 * Config - Main Entry Point
 * Re-exports all configuration modules
 */

// Environment & Runtime
export * from './env.js';

// Semantic & Ontology Constants
export * from './semantic.js';

// Regex & Parsing Constants
export * from './regex.js';

// Platform & UI Constants
export * from './platform.js';

// Canonical Configuration
export * from './canonical.js';

// Loop Config Schema
export * from './loopSchema.js';

// Settings Schema (for validation)
export * from './settingsSchema.js';

// Note-Based Configuration (config extracted from note properties)
export * from './NoteBasedConfig.js';

// Re-export UI types
export type { AppSettings } from '../types/ui.js';