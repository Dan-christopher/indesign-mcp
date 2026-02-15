function get_document_structure(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var docData = {
        name: doc.name,
        filePath: doc.fullName.fsName,
        id: doc.id.toString(),
        metadata: {
            creationDate: doc.label, // InDesign doesn't expose easy creation date, using label as placeholder or need custom logic
            saved: doc.saved,
        },
        structure: {
            spreads: [],
            pages: [],
            stories: []
        },
        resources: {
            paragraphStyles: [],
            fonts: []
        },
        validation: {
            summary: {
                oversetCount: 0,
                missingFontsCount: 0
            }
        }
    };

    // --- Pages & Spreads ---
    for (var i = 0; i < doc.spreads.length; i++) {
        var spread = doc.spreads[i];
        var spreadData = {
            id: spread.id.toString(),
            pages: [],
            flattedPageIds: []
        };

        for (var j = 0; j < spread.pages.length; j++) {
            var page = spread.pages[j];
            var pageData = {
                id: page.id.toString(),
                name: page.name,
                index: page.documentOffset,
                side: page.side.toString(),
                dimensions: {
                    width: page.bounds[3] - page.bounds[1],
                    height: page.bounds[2] - page.bounds[0]
                },
                pageItems: []
            };

            // Extract Page Items
            for (var k = 0; k < page.pageItems.length; k++) {
                var item = page.pageItems[k];
                var itemData = {
                    id: item.id.toString(),
                    type: item.getElements()[0].constructor.name, // Helper to get class name
                    bounds: item.geometricBounds,
                    label: item.label
                };

                if (item instanceof TextFrame) {
                    itemData.type = "TextFrame";
                    itemData.contentsSnippet = item.contents.substring(0, 100);
                    itemData.overflows = item.overflows;
                    itemData.parentStoryId = item.parentStory.id.toString();

                    if (item.overflows) {
                        docData.validation.summary.oversetCount++;
                    }
                }

                pageData.pageItems.push(itemData);
            }

            spreadData.pages.push(pageData);
            spreadData.flattedPageIds.push(page.id.toString());
            docData.structure.pages.push(pageData);
        }
        docData.structure.spreads.push(spreadData);
    }

    // --- Styles ---
    for (var i = 0; i < doc.paragraphStyles.length; i++) {
        var pStyle = doc.paragraphStyles[i];
        docData.resources.paragraphStyles.push({
            id: pStyle.id.toString(),
            name: pStyle.name,
            fontFamily: pStyle.appliedFont.name, // Simplified
            pointSize: pStyle.pointSize
        });
    }

    return docData;
}
