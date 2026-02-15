import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { InDesignDocument, ParagraphStyle } from "../types/indesign.js";
import { runInDesignScript } from "../bridge/runner.js";
import { LockManager } from "../bridge/lock_manager.js";
import { Guardrails } from "./guardrails.js";

export class InDesignServer {
    private server: McpServer;

    constructor() {
        this.server = new McpServer({
            name: "indesign-mcp",
            version: "1.0.0",
        });

        this.registerTools();
    }

    // Use arrow function to bind 'this' correctly
    private safeExecute = async (command: string, payload: any, needsLock: boolean = true) => {
        const locks = LockManager.getInstance();
        const docId = "active-doc"; // In a real multi-doc scenario, we'd parse this from payload

        // 1. Guardrails
        const safety = Guardrails.validateRequest(command, payload);
        if (!safety.safe) {
            return {
                content: [{ type: "text" as const, text: `Safety Violation: ${safety.reason}` }],
                isError: true,
            };
        }

        // 2. Locks
        if (needsLock) {
            if (!locks.acquireLock(docId)) {
                return {
                    content: [{ type: "text" as const, text: `Error: Document is currently busy/locked.` }],
                    isError: true,
                };
            }
        }

        try {
            const result = await runInDesignScript(command, payload);
            return {
                content: [{
                    type: "text" as const,
                    text: JSON.stringify(result, null, 2)
                }],
            };
        } catch (error: any) {
            return {
                content: [{ type: "text" as const, text: `Error: ${error.message}` }],
                isError: true,
            };
        } finally {
            if (needsLock) {
                locks.releaseLock(docId);
            }
        }
    }

    // Use arrow function to bind 'this' correctly
    private registerTools = () => {
        // 1. get_document_structure
        this.server.tool(
            "get_document_structure",
            {
                pageRange: z.string().optional().describe("Range of pages to retrieve (e.g., '1-5', '1,3,5')"),
            },
            async ({ pageRange }) => {
                // Read-only, no lock needed usually, but good to check if busy
                return this.safeExecute("get_document_structure", { pageRange }, false);
            }
        );

        // 2. update_paragraph_style
        this.server.tool(
            "update_paragraph_style",
            {
                styleName: z.string().describe("Name of the paragraph style to update"),
                updates: z.object({
                    fontFamily: z.string().optional(),
                    fontStyle: z.string().optional(),
                    pointSize: z.number().optional(),
                    leading: z.union([z.number(), z.literal("Auto")]).optional(),
                    justification: z.enum(['Left', 'Center', 'Right', 'Justify']).optional(),
                    spaceBefore: z.number().optional(),
                    spaceAfter: z.number().optional(),
                    firstLineIndent: z.number().optional(),
                    fillColorId: z.string().optional(),
                }).describe("Style properties to update"),
            },
            async ({ styleName, updates }) => {
                return this.safeExecute("update_paragraph_style", { styleName, updates });
            }
        );

        // 3. create_master_page
        this.server.tool(
            "create_master_page",
            {
                name: z.string().describe("Name of the new master page"),
                prefix: z.string().max(4).describe("Prefix for the master page (up to 4 chars)"),
                baseOn: z.string().optional().describe("Name of existing master to base on"),
            },
            async ({ name, prefix, baseOn }) => {
                return this.safeExecute("create_master_page", { name, prefix, baseOn });
            }
        );

        // 4. refactor_typography_scale
        this.server.tool(
            "refactor_typography_scale",
            {
                baseSize: z.number().describe("Base font size in points"),
                scaleRatio: z.number().describe("Modular scale ratio (e.g. 1.25 for Major Third)"),
                targetFontMap: z.record(z.string(), z.string()).describe("Map of style names to scale steps"),
            },
            async ({ baseSize, scaleRatio, targetFontMap }) => {
                return this.safeExecute("refactor_typography_scale", { baseSize, scaleRatio, targetFontMap });
            }
        );

        // 5. fix_overset_text
        this.server.tool(
            "fix_overset_text",
            {
                targetFrameId: z.string().optional().describe("Specific frame ID to fix. If omitted, fixes all."),
                strategy: z.enum(['expand_frame', 'auto_leading', 'new_page']).describe("Strategy to resolve overset"),
            },
            async ({ targetFrameId, strategy }) => {
                return this.safeExecute("fix_overset_text", { targetFrameId, strategy });
            }
        );

        // 6. analyze_print_readiness
        this.server.tool(
            "analyze_print_readiness",
            {
                dpiThreshold: z.number().default(300).describe("Minimum DPI threshold"),
                bleedCheck: z.boolean().default(true).describe("Check for bleed issues"),
            },
            async ({ dpiThreshold, bleedCheck }) => {
                // Read-only
                return this.safeExecute("analyze_print_readiness", { dpiThreshold, bleedCheck }, false);
            }
        );
    }

    public start = async () => {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error("InDesign MCP Server running on stdio");
    }
}
