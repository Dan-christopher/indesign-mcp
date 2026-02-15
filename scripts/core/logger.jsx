// Logger Utility for ExtendScript
var Logger = (function () {
    return {
        log: function (message) {
            $.writeln("[INFO] " + message);
        },
        error: function (message) {
            $.writeln("[ERROR] " + message);
        },
        warn: function (message) {
            $.writeln("[WARN] " + message);
        },
        json: function (obj) {
            $.writeln("[JSON] " + JSON.stringify(obj));
        }
    };
})();
