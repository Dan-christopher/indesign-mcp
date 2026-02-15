export interface SafetyCheckResult {
    safe: boolean;
    reason?: string;
}

export class Guardrails {
    public static validateRequest(command: string, payload: any): SafetyCheckResult {
        // 1. Check for missing critical identifiers
        // (Most validation is handled by Zod, this is for logic safety)

        // 2. Destructive Action Checks
        if (command === "fix_overset_text") {
            if (payload.strategy === "new_page") {
                // High risk: adding pages automatically
                // For MVP, we might allow it, or warn. 
                // Let's assume it's safe but requires explicit intent (Zod handles enum)
            }
        }

        // 3. Scale Limits
        if (command === "refactor_typography_scale") {
            if (payload.scaleRatio > 3 || payload.scaleRatio < 1) {
                return { safe: false, reason: "Typography scale ratio must be between 1.0 and 3.0 to prevent layout explosion." };
            }
            if (payload.baseSize > 100 || payload.baseSize < 6) {
                return { safe: false, reason: "Base font size unreasonable (must be 6pt - 100pt)." };
            }
        }

        return { safe: true };
    }
}
