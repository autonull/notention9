export { 
    alignToOntology, 
    explainAlignment, 
    type AlignmentExplanation 
} from './ExtractionPipeline.js';

export {
    type PropertyExtractor as PropertyExtractorInterface,
    type ExtractionResult as PropertyExtractorResult,
} from './PropertyExtractorInterface.js';

export { PropertyExtractor } from '../notes/propertyExtractor/PropertyExtractor.js';

export {
    ExtractionPipeline,
    createExtractionPipeline,
    defaultStages,
    type ExtractionStage,
    type ExtractionStageName,
    type ExtractionContext,
    type ExtractionOptions,
    type ExtractionResult,
    type ExtractionExplanation,
    type AIExtractionProvider,
    DeterministicStage,
    PatternStage,
    OntologyKeyStage,
    FuzzyStage,
    AIStage,
    EXTRACTION_STAGE_PRIORITIES,
    EXTRACTION_STAGE_CONFIDENCE,
    DEFAULT_EXTRACTION_OPTIONS,
    getStagePriority,
    getStageConfidence,
} from './ExtractionPipeline.js';

export {
    isGrounded,
    pruneUngrounded,
    pruneUngroundedWithSpans,
} from './propertyGrounding.js';

export {
    runConfidenceCalibration,
    addCalibrationToProperties,
    calibrateConfidence,
    type CalibrationConfig,
    type CalibrationResult,
    type ConfidenceBin,
    DEFAULT_CALIBRATION_CONFIG,
} from './confidenceCalibration.js';

export {
    getConfidenceBucket,
    getConfidenceBucketLabel,
    getConfidenceBucketColor,
    type PropertyWithCalibration,
    CONFIDENCE_BUCKETS,
    type ConfidenceBucket,
} from './confidenceDisplay.js';

export {
    runHeuristicExtraction,
    progressiveExtract,
    createProgressiveExtractor,
    type ProgressiveExtractionOptions,
    type ProgressiveExtractionResult,
} from './progressiveExtraction.js';

// Re-export core types
export type { Property, OntologyNode } from '../types/index.js';