#!/usr/bin/env node
import { InDesignServer } from "./server.js";

async function main() {
    try {
        const server = new InDesignServer();
        await server.start();
    } catch (error) {
        console.error("Fatal error in MCP server:", error);
        process.exit(1);
    }
}

main();
