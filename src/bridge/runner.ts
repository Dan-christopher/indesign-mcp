import { join } from "path";
import { writeFileSync, readFileSync, unlinkSync, existsSync, mkdirSync } from "fs";
import { homedir } from "os";
import { randomUUID } from "crypto";

// Configuration
// Set to TRUE to use the internal mock (for testing without InDesign)
// Set to FALSE to try and talk to real InDesign via the bridge folder
const MOCK_INDESIGN = false;

const BRIDGE_DIR = join(homedir(), "Desktop", "indesign-bridge");
const REQ_DIR = join(BRIDGE_DIR, "requests");
const RES_DIR = join(BRIDGE_DIR, "responses");

// Ensure directories exist
if (!existsSync(BRIDGE_DIR)) mkdirSync(BRIDGE_DIR, { recursive: true });
if (!existsSync(REQ_DIR)) mkdirSync(REQ_DIR, { recursive: true });
if (!existsSync(RES_DIR)) mkdirSync(RES_DIR, { recursive: true });

export async function runInDesignScript(command: string, payload: object): Promise<any> {
    const requestId = randomUUID();
    const requestPayload = JSON.stringify({ command, payload });

    console.error(`[Bridge] Preparing command '${command}' (ID: ${requestId})`);

    if (MOCK_INDESIGN) {
        return executeMock(command, payload);
    } else {
        return executeReal(requestId, requestPayload);
    }
}

async function executeMock(command: string, payload: any): Promise<any> {
    console.error(`[Bridge] Mocking execution for: ${command}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    return generateMockResponse(command, payload);
}

async function executeReal(requestId: string, payloadStr: string): Promise<any> {
    const reqFile = join(REQ_DIR, `req_${requestId}.json`);
    const resFile = join(RES_DIR, `res_${requestId}.json`);

    try {
        // 1. Write Request
        writeFileSync(reqFile, payloadStr);
        console.error(`[Bridge] Wrote request to ${reqFile}`);

        // 2. Poll for Response
        // We poll every 100ms for up to 30 seconds
        const timeout = 30000;
        const interval = 200;
        const startTime = Date.now();

        while (Date.now() - startTime < timeout) {
            if (existsSync(resFile)) {
                // Found it!
                // Give a tiny buffer for write completion (not strictly necessary with atomic rename but good practice with simple FS writes)
                await new Promise(r => setTimeout(r, 50));

                const content = readFileSync(resFile, 'utf-8');

                // Cleanup
                try { unlinkSync(resFile); } catch (e) { /* ignore */ }

                console.error(`[Bridge] Received valid response`);
                return JSON.parse(content);
            }
            // Wait
            await new Promise(r => setTimeout(r, interval));
        }

        throw new Error(`Timeout waiting for InDesign response (ID: ${requestId})`);

    } catch (error: any) {
        console.error(`[Bridge] Error: ${error.message}`);
        // Cleanup request if it failed
        if (existsSync(reqFile)) {
            try { unlinkSync(reqFile); } catch (e) { /* ignore */ }
        }
        throw error;
    }
}

// Helper to generate realistic mock data
function generateMockResponse(command: string, payload: any): any {
    switch (command) {
        case "get_document_structure":
            return {
                name: "Mock_Document.indd",
                id: "doc-123",
                structure: {
                    spreads: [{ id: "spread-1", pages: [] }],
                    pages: [{ id: "page-1", name: "1", index: 0 }],
                    stories: []
                },
                validation: { summary: { oversetCount: 0 } }
            };

        case "update_paragraph_style":
            return {
                success: true,
                updatedStyle: payload.styleName,
                appliedUpdates: payload.updates
            };

        case "create_master_page":
            return {
                id: "master-new-1",
                name: payload.name,
                prefix: payload.prefix,
                status: "created"
            };

        case "refactor_typography_scale":
            return {
                updatedStyles: Object.keys(payload.targetFontMap || {}).length,
                summary: "Refactored styles based on scale " + payload.scaleRatio
            };

        case "fix_overset_text":
            return {
                fixedCount: 1,
                remainingOversets: 0,
                strategy: payload.strategy
            };

        case "analyze_print_readiness":
            return {
                ready: true,
                issues: [],
                checked: payload
            };

        default:
            throw new Error(`Unknown command mock: ${command}`);
    }
}
