//@include "json2.jsx"
//@include "logger.jsx"

// -- Command Handler Imports will go here --
// @include "../commands/get_document_structure.jsx"
// @include "../commands/update_paragraph_style.jsx"
// @include "../commands/create_master_page.jsx"
// @include "../commands/refactor_typography_scale.jsx"
// @include "../commands/fix_overset_text.jsx"
// @include "../commands/analyze_print_readiness.jsx"

function main() {
    try {
        // Mocking input arguments for now (In real usage, we pass args via the bridge)
        // var args = app.scriptArgs.getValue("mcp_payload");
        var args = arguments.length > 0 ? arguments[0] : "{}";

        if (!args || args === "") {
            // For testing inside ESTK/InDesign directly without bridge
            // Logger.warn("No arguments provided. Running default test mode if applicable.");
            return JSON.stringify({ status: "error", error: "No arguments provided" });
        }

        var request = JSON.parse(args);
        var command = request.command;
        var payload = request.payload || {};
        var result = {};

        // Wrap execution in doScript for Undo grouping
        // app.doScript(script, scriptingLanguage, args, undoMode, undoName)
        // Since we are inside the script, we wrap the handler call.
        // However, 'app.doScript' takes a function or string. passing a function is cleaner.

        var runCommand = function () {
            switch (command) {
                case "get_document_structure":
                    return get_document_structure(payload);
                case "update_paragraph_style":
                    return update_paragraph_style(payload);
                case "create_master_page":
                    return create_master_page(payload);
                case "refactor_typography_scale":
                    return refactor_typography_scale(payload);
                case "fix_overset_text":
                    return fix_overset_text(payload);
                case "analyze_print_readiness":
                    return analyze_print_readiness(payload);
                default:
                    throw new Error("Unknown command: " + command);
            }
        };

        // We use UndoModes.ENTIRE_SCRIPT (value is usually 'fast entire script' or 'entire script')
        // Enum: UndoModes.ENTIRE_SCRIPT / UndoModes.FAST_ENTIRE_SCRIPT
        // If app.doScript is not available (some very old versions?), we fallback.
        if (app.doScript) {
            // We need to capture the result from the inner function. doScript doesn't return it directly easily in all versions.
            // But we can assign to an outer var.
            app.doScript(function () {
                result = runCommand();
            }, ScriptLanguage.JAVASCRIPT, [], UndoModes.ENTIRE_SCRIPT, "MCP: " + command);
        } else {
            result = runCommand();
        }

        // Return JSON string strictly
        return JSON.stringify({ status: "success", data: result });

    } catch (e) {
        Logger.error(e.toString());
        return JSON.stringify({ status: "error", error: e.toString(), stack: $.stack });
    }
}

// Global execution if running directly (bridge often calls main() explicitly, but good to have)
// main(); 
