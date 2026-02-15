function refactor_typography_scale(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var baseSize = payload.baseSize;
    var scaleRatio = payload.scaleRatio;
    var targetFontMap = payload.targetFontMap; // { "Header 1": "sample_scale_step" }?

    // Actually, payload map likely: { "H1": 3, "H2": 2, "Body": 0, "Caption": -1 }
    // We calculate size = baseSize * Math.pow(scaleRatio, step)

    var updatedCount = 0;
    var summary = [];

    for (var styleName in targetFontMap) {
        if (targetFontMap.hasOwnProperty(styleName)) {
            var step = parseFloat(targetFontMap[styleName]);
            var newSize = baseSize * Math.pow(scaleRatio, step);
            // Round to 2 decimals
            newSize = Math.round(newSize * 100) / 100;

            var style = doc.paragraphStyles.itemByName(styleName);
            if (style.isValid) {
                var oldSize = style.pointSize;
                style.pointSize = newSize;
                updatedCount++;
                summary.push(styleName + ": " + oldSize + "pt -> " + newSize + "pt");
            } else {
                Logger.warn("Style '" + styleName + "' not found for rescaling.");
            }
        }
    }

    return {
        updatedStyles: updatedCount,
        summary: summary.join(", ")
    };
}
