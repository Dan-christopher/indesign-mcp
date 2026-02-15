function fix_overset_text(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var targetFrameId = payload.targetFrameId;
    var strategy = payload.strategy; // 'expand_frame' | 'auto_leading' | 'new_page'

    var framesToFix = [];

    if (targetFrameId) {
        var item = doc.pageItems.itemByID(parseInt(targetFrameId));
        if (item.isValid && item instanceof TextFrame && item.overflows) {
            framesToFix.push(item);
        }
    } else {
        // Find all overset frames
        // InDesign doesn't have a fast "get all overset" property on doc, must iterate pages or stories
        // Iterating stories is safer for text content
        for (var i = 0; i < doc.stories.length; i++) {
            var story = doc.stories[i];
            if (story.overflows) {
                // The last text container is usually the one overflowing
                var lastFrame = story.textContainers[story.textContainers.length - 1];
                if (lastFrame instanceof TextFrame) {
                    framesToFix.push(lastFrame);
                }
            }
        }
    }

    var fixedCount = 0;

    for (var j = 0; j < framesToFix.length; j++) {
        var frame = framesToFix[j];

        try {
            if (strategy === "expand_frame") {
                // Determine how much space is needed. 
                // Fit frame to content is easiest
                frame.fit(FitOptions.FRAME_TO_CONTENT);
                fixedCount++;
            } else if (strategy === "auto_leading") {
                // Try to reduce leading slightly? Or just set to auto if fixed?
                // Simple implementation: Switch to Auto Leading
                // Iterate paragraphs
                for (var p = 0; p < frame.paragraphs.length; p++) {
                    frame.paragraphs[p].leading = Leading.AUTO;
                }
                // Check if still overset?
                if (!frame.overflows) fixedCount++;
            }
            // 'new_page' is complex: requires threading to new frame on new page.
            // Omitted for Phase 4 MVP stability.
        } catch (e) {
            Logger.error("Failed to fix frame " + frame.id + ": " + e.message);
        }
    }

    return {
        fixedCount: fixedCount,
        remainingOversets: framesToFix.length - fixedCount,
        strategy: strategy
    };
}
