import { InDesignDocument, InDesignDocument as Document } from "../src/types/indesign.js";

const mockDocument: Document = {
    id: "session-12345",
    name: "AnnualReport_2024.indd",
    filePath: "C:\\Projects\\Reports\\AnnualReport_2024.indd",
    metadata: {
        creationDate: "2024-01-15T10:00:00Z",
        modificationDate: "2024-02-14T14:30:00Z",
        fileSize: 1024000,
        saved: true,
        zeroPoint: [0, 0],
        measurementUnits: {
            horizontal: "Millimeters",
            vertical: "Millimeters"
        }
    },
    structure: {
        spreads: [
            {
                id: "spread-1",
                pages: [], // Populated below
                flattedPageIds: ["page-1"]
            }
        ],
        masterSpreads: [],
        pages: [
            {
                id: "page-1",
                name: "1",
                index: 0,
                side: "single",
                dimensions: { width: 210, height: 297 },
                margins: { top: 20, bottom: 20, left: 20, right: 20 },
                pageItems: [
                    {
                        id: "frame-1",
                        type: "TextFrame",
                        parentStoryId: "story-1",
                        contentsSnippet: "Welcome to the annual report...",
                        characterCount: 500,
                        overflows: false,
                        rotationAngle: 0,
                        bounds: [50, 20, 100, 190],
                        visible: true,
                        locked: false
                    }
                ]
            }
        ],
        stories: [
            {
                id: "story-1",
                textFrameIds: ["frame-1"],
                contents: "Welcome to the annual report..."
            }
        ]
    },
    resources: {
        paragraphStyles: [
            {
                id: "pstyle-1",
                name: "Body Text",
                fontFamily: "Arial",
                fontStyle: "Regular",
                pointSize: 11,
                leading: 14,
                justification: "Left",
                spaceBefore: 0,
                spaceAfter: 2,
                firstLineIndent: 0
            }
        ],
        characterStyles: [],
        colors: [
            {
                id: "color-1",
                name: "Brand Red",
                model: "Process",
                space: "CMYK",
                values: [0, 100, 100, 0]
            }
        ],
        fonts: [
            {
                name: "Arial Regular",
                fontFamily: "Arial",
                fontStyle: "Regular",
                status: "Installed"
            }
        ],
        links: []
    },
    validation: {
        hasOversetCalcuated: true,
        preflightErrors: [],
        summary: {
            oversetCount: 0,
            missingLinksCount: 0,
            missingFontsCount: 0
        }
    }
};

console.log("Mock document created successfully:", mockDocument.name);
