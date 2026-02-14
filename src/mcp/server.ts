import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { InDesignDocument, ParagraphStyle } from "../types/indesign.js";

// Mock data integration would happen here or via bridge
// For now, we stub the responses to satisfy the interface

export class InDesignServer {
    private server: McpServer;

    constructor() {
        this.server = new McpServer({
            name: "indesign-mcp",
            version: "1.0.0",
        });

        this.registerTools();
    }

    private registerTools() {
        // 1. get_document_structure
        this.server.tool(
            "get_document_structure",
            {
                pageRange: z.string().optional().describe("Range of pages to retrieve (e.g., '1-5', '1,3,5')"),
            },
            async ({ pageRange }) => {
                // TODO: Call InDesign bridge
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({ message: "Mock document structure", pageRange }, null, 2)
                    }],
                };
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
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({ status: "success", updatedStyle: styleName, updates }, null, 2)
                    }],
                };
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
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({ id: "master-new", name, prefix, baseOn }, null, 2)
                    }],
                };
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
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({
                            updatedStyles: Object.keys(targetFontMap).length,
                            summary: `Refactored typography with base ${baseSize}pt and ratio ${scaleRatio}`
                        }, null, 2)
                    }],
                };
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
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({
                            fixedCount: 1,
                            remainingOversets: 0,
                            strategy
                        }, null, 2)
                    }],
                };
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
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({
                            ready: true,
                            issues: [],
                            checked: { dpiThreshold, bleedCheck }
                        }, null, 2)
                    }],
                };
            }
        );
    }

    public async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error("InDesign MCP Server running on stdio");
    }
}
