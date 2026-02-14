export interface InDesignDocument {
    id: string; // Unique session ID or file path hash
    name: string;
    filePath: string;
    metadata: DocumentMetadata;
    structure: DocumentStructure;
    resources: DocumentResources;
    validation: ValidationStatus;
}

export interface DocumentMetadata {
    creationDate: string;
    modificationDate: string;
    fileSize: number;
    saved: boolean;
    zeroPoint: Point;
    measurementUnits: {
        horizontal: string; // e.g. "Points", "Millimeters"
        vertical: string;
    };
}

export interface DocumentStructure {
    spreads: Spread[];
    masterSpreads: MasterSpread[];
    pages: Page[];
    stories: Story[]; // Text content storage
}

export interface DocumentResources {
    paragraphStyles: ParagraphStyle[];
    characterStyles: CharacterStyle[];
    colors: ColorSwatch[];
    fonts: FontInfo[];
    links: LinkAsset[];
}

export interface ValidationStatus {
    hasOversetCalcuated: boolean;
    preflightErrors: PreflightError[];
    summary: {
        oversetCount: number;
        missingLinksCount: number;
        missingFontsCount: number;
    };
}

// --- Layout Definitions ---

export interface Spread {
    id: string;
    pages: Page[]; // Nested pages for easy context
    flattedPageIds: string[];
}

export interface MasterSpread {
    id: string;
    name: string;
    namePrefix: string;
    pages: Page[];
}

export interface Page {
    id: string;
    name: string;
    index: number; // 0-based index in document
    side: 'left' | 'right' | 'single';
    dimensions: {
        width: number;
        height: number;
    };
    margins: Margins;
    masterPageId?: string;
    pageItems: AnyPageItem[];
}

export interface Margins {
    top: number;
    bottom: number;
    left?: number;
    right?: number;
    inside?: number;
    outside?: number;
}

// --- Page Items ---

export type PageItemType = 'TextFrame' | 'Rectangle' | 'Image' | 'Group' | 'GraphicLine' | 'Oval' | 'Polygon';

export interface PageItem {
    id: string;
    type: PageItemType;
    name?: string;
    label?: string; // Script label
    bounds: Bounds; // [y1, x1, y2, x2] (Top, Left, Bottom, Right)
    visible: boolean;
    locked: boolean;
    parentPageId?: string;
}

export interface TextFrame extends PageItem {
    type: 'TextFrame';
    parentStoryId: string;
    previousTextFrameId?: string;
    nextTextFrameId?: string;
    contentsSnippet: string; // First ~100 chars for context
    characterCount: number;
    overflows: boolean; // IMPT: AI uses this to detect issues
    rotationAngle: number;
    fillColorId?: string;
}

export interface ImageFrame extends PageItem {
    type: 'Image';
    linkedAssetId?: string;
    actualPpi: [number, number];
    effectivePpi: [number, number];
    scaling: [number, number];
    rotationAngle: number;
}

export type AnyPageItem = PageItem | TextFrame | ImageFrame;

// --- Resources ---

export interface ParagraphStyle {
    id: string;
    name: string;
    parentStyleId?: string;
    fontFamily: string;
    fontStyle: string;
    pointSize: number;
    leading: number | 'Auto';
    justification: 'Left' | 'Center' | 'Right' | 'Justify' | string;
    spaceBefore: number;
    spaceAfter: number;
    firstLineIndent: number;
    fillColorId?: string;
}

export interface CharacterStyle {
    id: string;
    name: string;
    parentStyleId?: string;
    fontFamily?: string;
    fontStyle?: string;
    pointSize?: number;
    fillColorId?: string;
}

export interface ColorSwatch {
    id: string;
    name: string;
    model: 'Process' | 'Spot';
    space: 'RGB' | 'CMYK' | 'LAB';
    values: number[];
}

export interface FontInfo {
    name: string;
    fontFamily: string;
    fontStyle: string;
    status: 'Installed' | 'Missing' | 'Substituted';
}

export interface LinkAsset {
    id: string;
    name: string;
    filePath: string;
    status: 'Normal' | 'Missing' | 'Modified';
    size: number;
    date: string;
    format: string; // JPEG, PNG, PDF, etc.
}

// --- Content Storage ---

export interface Story {
    id: string;
    textFrameIds: string[]; // Order of frames in the story
    contents: string; // Full text content on demand? Or limited?
}

// --- Utilities ---

export type Bounds = [number, number, number, number]; // Top, Left, Bottom, Right
export type Point = [number, number];

export interface PreflightError {
    type: 'Overset' | 'MissingLink' | 'MissingFont' | 'LowResolution';
    targetId: string;
    description: string;
}
