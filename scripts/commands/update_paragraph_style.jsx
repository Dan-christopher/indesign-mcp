function update_paragraph_style(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var styleName = payload.styleName;
    var updates = payload.updates;

    var style = doc.paragraphStyles.itemByName(styleName);
    if (!style.isValid) {
        throw new Error("Paragraph style '" + styleName + "' not found.");
    }

    // Apply updates
    if (updates.pointSize !== undefined) style.pointSize = updates.pointSize;
    if (updates.leading !== undefined) style.leading = updates.leading;
    if (updates.spaceBefore !== undefined) style.spaceBefore = updates.spaceBefore;
    if (updates.spaceAfter !== undefined) style.spaceAfter = updates.spaceAfter;
    if (updates.firstLineIndent !== undefined) style.firstLineIndent = updates.firstLineIndent;
    if (updates.justification !== undefined) {
        // Map string to Justification enum if needed, or rely on correct string input
        // InDesign scripting can often take the string or the enum
        try {
            style.justification = Justification[updates.justification.toUpperCase()];
        } catch (e) {
            // Fallback for simple assignment if enum mapping fails or exact string is provided
            style.justification = updates.justification;
        }
    }

    // Font handling needs care (find font first)
    if (updates.fontFamily && updates.fontStyle) {
        try {
            var fontName = updates.fontFamily + "\t" + updates.fontStyle;
            var font = app.fonts.item(fontName);
            if (font.isValid) {
                style.appliedFont = font;
            } else {
                Logger.warn("Font " + fontName + " not valid, skipping font update.");
            }
        } catch (e) {
            Logger.warn("Failed to apply font: " + e.message);
        }
    }

    return {
        success: true,
        updatedStyle: style.name,
        appliedUpdates: updates
    };
}
