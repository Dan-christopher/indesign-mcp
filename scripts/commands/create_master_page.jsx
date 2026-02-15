function create_master_page(payload) {
    if (app.documents.length === 0) {
        throw new Error("No active document found.");
    }

    var doc = app.activeDocument;
    var name = payload.name;
    var prefix = payload.prefix;
    var baseOnName = payload.baseOn;

    // Check if master already exists
    var existingMaster = doc.masterSpreads.itemByName(prefix + "-Master");
    if (existingMaster.isValid) {
        // Return existing if matches name, or error? 
        // For now, let's assume if it exists we return it to be idempotent-ish
        return {
            id: existingMaster.id.toString(),
            name: existingMaster.name,
            prefix: existingMaster.namePrefix,
            status: "existed"
        };
    }

    var newMaster = doc.masterSpreads.add();
    newMaster.namePrefix = prefix;
    newMaster.baseName = name; // .name proper is read-only often, baseName/prefix combo makes the full name

    if (baseOnName) {
        var baseMaster = doc.masterSpreads.itemByName(baseOnName);
        if (baseMaster.isValid) {
            newMaster.appliedMaster = baseMaster;
        } else {
            Logger.warn("Base master '" + baseOnName + "' not found. Created without it.");
        }
    }

    return {
        id: newMaster.id.toString(),
        name: newMaster.name,
        prefix: newMaster.namePrefix,
        status: "created"
    };
}
