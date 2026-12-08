/**
 * Shared Evaluation Statistics Utilities
 * Generic statistical functions for verdict engines, coverage, and calibration
 */

// --- Statistical helpers ---

/**
 * Mean of array
 */
export function mean(arr: number[]): number {
    if (arr.length === 0) return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/**
 * Standard deviation of array
 */
export function std(arr: number[]): number {
    if (arr.length < 2) return 0;
    const m = mean(arr);
    return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / (arr.length - 1));
}

/**
 * Student's t CDF approximation (Abramowitz & Stegun 26.5.27)
 * Internal implementation
 */
function studentTCdfInternal(t: number, df: number): number {
    if (t <= 0) return 0;
    
    const x = df / (df + t * t);
    const a = df / 2;
    const b = 0.5;
    
    // Incomplete beta function approximation
    // Using continued fraction for I_x(a, b)
    return 1 - 0.5 * Math.exp(a * Math.log(x) + b * Math.log(1 - x) - logBeta(a, b)) * continuedFraction(a, b, x);
}

function logBeta(a: number, b: number): number {
    return logGamma(a) + logGamma(b) - logGamma(a + b);
}

function logGamma(z: number): number {
    // Lanczos approximation
    const p = [
        676.5203681218851, -1259.1392167224028, 771.32342877765313,
        -176.61502916214059, 12.507343278686905, -0.13857109526572012,
        9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    
    if (z < 0.5) {
        return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    }
    
    z -= 1;
    let x = 0.99999999999980993;
    for (let i = 0; i < p.length; i++) {
        x += p[i]! / (z + i + 1);
    }
    
    const t = z + p.length - 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

function continuedFraction(a: number, b: number, x: number): number {
    // Lentz's method for continued fraction
    const fpmin = 1e-30;
    let f = fpmin;
    let c = f;
    let d = 1 / f;
    
    for (let n = 1; n <= 100; n++) {
        const m = Math.floor((n + 1) / 2);
        const aa = n % 2 === 1 ? m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)) : 
                   -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1));
        
        d = 1 + aa * d;
        if (d < fpmin) d = fpmin;
        c = 1 + aa / c;
        if (c < fpmin) c = fpmin;
        
        d = 1 / d;
        const del = d * c;
        f *= del;
        
        if (Math.abs(del - 1) < 1e-10) break;
    }
    
    return f;
}

/**
 * Student's t CDF approximation (Abramowitz & Stegun 26.5.27)
 * Exported for use in verdict engines
 */
export function studentTCdf(t: number, df: number): number {
    return studentTCdfInternal(t, df);
}

/**
 * Welch's t-test for two independent samples (paired runs use same seeds so paired t-test)
 * Returns p-value (two-tailed)
 */
export function pairedTTest(baseline: number[], candidate: number[]): number {
    if (baseline.length !== candidate.length || baseline.length < 2) {
        return 1.0;
    }
    
    const n = baseline.length;
    const diffs = baseline.map((b, i) => candidate[i]! - b);
    const meanDiff = mean(diffs);
    const stdDiff = std(diffs);
    
    if (stdDiff === 0) {
        return meanDiff === 0 ? 1.0 : 0.0;
    }
    
    const tStat = meanDiff / (stdDiff / Math.sqrt(n));
    
    // Approximate two-tailed p-value using Student's t-distribution
    // For small samples, this is approximate but sufficient for our use
    const df = n - 1;
    return 2 * (1 - studentTCdfInternal(Math.abs(tStat), df));
}

/**
 * Confidence interval for mean difference (paired)
 */
export function pairedConfidenceInterval(baseline: number[], candidate: number[], confidence = 0.95): [number, number] {
    const diffs = baseline.map((b, i) => (candidate[i] ?? Number.NaN) - b);
    const n = diffs.length;
    const meanDiff = mean(diffs);
    const stdDiff = std(diffs);
    const se = stdDiff / Math.sqrt(n);
    
    // t-critical for 95% CI (two-tailed)
    // Approximate for df = n-1
    const tCrit = n > 30 ? 1.96 : (n > 10 ? 2.23 : 3.18);
    const margin = tCrit * se;
    
    return [meanDiff - margin, meanDiff + margin];
}

// --- F1/Precision/Recall computation ---

export interface F1Result {
    precision: number;
    recall: number;
    f1: number;
}

/**
 * Compute F1 score for extraction
 * Used by both verdict.ts evaluateExtraction and coverage.ts compareFlatVsFacet
 */
export function computeF1(
    expected: Array<{ key: string; operator: string; values: string[] }>,
    extracted: Array<{ key: string; operator: string; values: string[] }>
): F1Result {
    let truePositives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;
    
    // Create lookup for expected
    const expectedMap = new Map<string, Set<string>>();
    for (const exp of expected) {
        const id = `${exp.key}::${exp.operator}`;
        const values = new Set(exp.values.map(v => v.toLowerCase().trim()));
        expectedMap.set(id, values);
    }
    
    // Check extracted against expected
    for (const prop of extracted) {
        const id = `${prop.key}::${prop.operator}`;
        const extractedValues = new Set(prop.values.map(v => v.toLowerCase().trim()));
        const expectedValues = expectedMap.get(id);
        
        if (expectedValues) {
            const matched = Array.from(extractedValues).some(v => expectedValues.has(v));
            if (matched) truePositives++;
            else falsePositives++;
            expectedMap.delete(id);
        } else {
            falsePositives++;
        }
    }
    
    // Remaining expected are false negatives
    falseNegatives = expectedMap.size;
    
    const precision = (truePositives + falsePositives) > 0 ? truePositives / (truePositives + falsePositives) : 1;
    const recall = (truePositives + falseNegatives) > 0 ? truePositives / (truePositives + falseNegatives) : 1;
    const f1 = (precision + recall) > 0 ? 2 * precision * recall / (precision + recall) : 0;
    
    return { precision, recall, f1 };
}

/**
 * Compute F1 score with forbidden properties (for verdict.ts evaluateExtraction)
 */
export function computeF1WithForbidden(
    expected: Array<{ key: string; operator: string; values: string[] }>,
    forbidden: Array<{ key: string; operator: string; values: string[] }>,
    extracted: Array<{ key: string; operator: string; values: string[] }>
): F1Result {
    let truePositives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;
    
    // Create lookups
    const expectedMap = new Map<string, Set<string>>();
    for (const exp of expected) {
        const id = `${exp.key}::${exp.operator}`;
        expectedMap.set(id, new Set(exp.values.map(v => v.toLowerCase().trim())));
    }
    
    const forbiddenMap = new Map<string, Set<string>>();
    for (const forb of forbidden) {
        const id = `${forb.key}::${forb.operator}`;
        forbiddenMap.set(id, new Set(forb.values.map(v => v.toLowerCase().trim())));
    }
    
    const expectedKeys = new Set(expected.map(e => `${e.key}::${e.operator}`));
    const forbiddenKeys = new Set(forbidden.map(f => `${f.key}::${f.operator}`));
    
    // Check extracted against expected and forbidden
    for (const prop of extracted) {
        const id = `${prop.key}::${prop.operator}`;
        const extractedValues = new Set(prop.values.map(v => v.toLowerCase().trim()));
        
        if (expectedKeys.has(id)) {
            const expectedValues = expectedMap.get(id)!;
            const matched = Array.from(extractedValues).some(v => expectedValues.has(v));
            if (matched) truePositives++;
            else falsePositives++;
            expectedMap.delete(id);
        } else if (forbiddenKeys.has(id)) {
            const forbiddenValues = forbiddenMap.get(id)!;
            const matched = Array.from(extractedValues).some(v => forbiddenValues.has(v));
            if (matched) falsePositives++;
        } else {
            // Unexpected extraction
            falsePositives++;
        }
    }
    
    // Remaining expected are false negatives
    falseNegatives = expectedMap.size;
    
    const precision = (truePositives + falsePositives) > 0 ? truePositives / (truePositives + falsePositives) : 1;
    const recall = (truePositives + falseNegatives) > 0 ? truePositives / (truePositives + falseNegatives) : 1;
    const f1 = (precision + recall) > 0 ? 2 * precision * recall / (precision + recall) : 0;
    
    return { precision, recall, f1 };
}

/**
 * Matches operator for extraction evaluation
 */
export function matchesOperator(value: string, operator: string, expected: string[]): boolean {
    const v = value.toLowerCase().trim();
    
    switch (operator) {
        case 'equals':
            return expected.some(e => v === e.toLowerCase().trim());
        case 'contains':
            return expected.some(e => v.includes(e.toLowerCase().trim()));
        case 'less than':
            return expected.some(e => parseFloat(v) < parseFloat(e));
        case 'greater than':
            return expected.some(e => parseFloat(v) > parseFloat(e));
        case 'matches':
            return expected.some(e => new RegExp(e, 'i').test(v));
        default:
            return false;
    }
}