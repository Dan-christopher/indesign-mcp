function analyze_print_readiness(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var dpiThreshold = payload.dpiThreshold || 300;
    var bleedCheck = payload.bleedCheck !== false;

    var issues = [];

    // Check Links / Images for DPI
    for (var i = 0; i < doc.links.length; i++) {
        var link = doc.links[i];
        if (link.status === LinkStatus.NORMAL) {
            var parent = link.parent; // Usually Image
            if (parent.hasOwnProperty("effectivePpi")) {
                var ppi = parent.effectivePpi;
                // ppi is array [x, y] or number? In ExtendScript usually array [x, y]
                // Be careful, sometimes it's single number if uniform
                var ppiX = (typeof ppi === 'object' && ppi.length > 0) ? ppi[0] : ppi;

                if (ppiX < dpiThreshold) {
                    issues.push({
                        type: "LowResolution",
                        targetId: parent.id.toString(),
                        description: "Image effective PPI (" + Math.round(ppiX) + ") is below threshold (" + dpiThreshold + ")."
                    });
                }
            }
        } else if (link.status === LinkStatus.LINK_MISSING) {
            issues.push({
                type: "MissingLink",
                targetId: link.parent.id.toString(),
                description: "Link is missing: " + link.name
            });
        }
    }

    // Check Fonts
    for (var f = 0; f < doc.fonts.length; f++) {
        var font = doc.fonts[f];
        if (font.status !== FontStatus.INSTALLED) {
            issues.push({
                type: "MissingFont",
                targetId: "doc-" + doc.id,
                description: "Font missing: " + font.name
            });
        }
    }

    // Check Bleed (Basic check: are margins == bleed? No, check if objects extend to bleed?)
    // This is hard to automate perfectly, but we can check if document has bleed defined
    if (bleedCheck) {
        var prefs = doc.documentPreferences;
        if (prefs.documentBleedBottomOffset === 0 && prefs.documentBleedTopOffset === 0) {
            issues.push({
                type: "PrintSetup",
                targetId: "doc-" + doc.id,
                description: "Document has no bleed defined."
            });
        }
    }

    // Preflight?
    // We can also trigger the active preflight profile, but results are async/complex to parse.
    // Manual checks above are faster for this scope.

    return {
        ready: issues.length === 0,
        issues: issues,
        checked: { dpiThreshold: dpiThreshold, bleedCheck: bleedCheck }
    };
}
