//@include "../core/json2.jsx"
//@include "../core/main.jsx"

// Configuration
var BRIDGE_FOLDER = Folder.desktop + "/indesign-bridge";
var REQUEST_FOLDER = new Folder(BRIDGE_FOLDER + "/requests");
var RESPONSE_FOLDER = new Folder(BRIDGE_FOLDER + "/responses");

// Ensure folders exist
if (!REQUEST_FOLDER.exists) REQUEST_FOLDER.create();
if (!RESPONSE_FOLDER.exists) RESPONSE_FOLDER.create();

function processRequests() {
    var requestFiles = REQUEST_FOLDER.getFiles("*.json");

    for (var i = 0; i < requestFiles.length; i++) {
        var reqFile = requestFiles[i];
        var content = "";

        // Read Request
        if (reqFile.open("r")) {
            content = reqFile.read();
            reqFile.close();
        }

        if (!content) continue;

        // Execute via main.jsx logic (which we included)
        // main() expects arguments array or relies on a tailored call.
        // We will adapt main.jsx's logic here or call it if it was refactored to take a string.
        // Only main() was refactored to take an argument, let's call it directly.
        var resultJson = main(content);

        // process main() return to ensure it is valid json string
        // The main function returns a JSON string, so we are good.

        // Write Response
        var resFileName = reqFile.name.replace("req_", "res_");
        var resFile = new File(RESPONSE_FOLDER + "/" + resFileName);

        if (resFile.open("w")) {
            resFile.write(resultJson);
            resFile.close();
        }

        // Delete Request
        reqFile.remove();
    }
}

// Polling Loop
// In InDesign, infinite loops freeze the UI. 
// A better approach for "Background" work is using IdleTasks, but those are complex.
// For this MVP bridge, we will use a blocking loop with sleep if possible, OR
// usually, we use a "Palette" (Window) with a loop, which keeps UI responsive-ish.
// Let's create a simple Palette window with a "Stop" button.

var win = new Window("palette", "MCP Bridge");
var status = win.add("statictext", undefined, "Waiting for requests...");
var btnStop = win.add("button", undefined, "Stop Bridge");

var keepRunning = true;

btnStop.onClick = function () {
    keepRunning = false;
    win.close();
};

win.onShow = function () {
    // This is a blocking loop pattern compatible with Palette windows in some versions
    // but typically we need to rely on 'sleep' in a separate thread or idleTask.
    // ExtendScript is single threaded. 
    // We will use `$.sleep(500)` inside a loop, but that blocks UI.
    // We'll use the window's `update` method or similar if we want responsiveness.
    // simpler: just loop.

    while (keepRunning) {
        processRequests();
        $.sleep(200); // 200ms poll
        win.update(); // Update UI
    }
}

win.show();
