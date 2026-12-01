let pendingContent;
let editorLoad;

// Patient details populate notes before the user opens the editor tab.
window.displayAsHTML = function (content) {
    pendingContent = content;
};

document.addEventListener("click", function (event) {
    if (!event.target.closest('[data-pm-tab="clinical_notes"]') || editorLoad) {
        return;
    }

    editorLoad = import("./clinical-notes.js")
        .then(function () {
            window.displayAsHTML(pendingContent);
        })
        .catch(function (error) {
            editorLoad = null;
            console.error("Unable to load the clinical notes editor:", error);
            if (typeof window.showToast === "function") {
                window.showToast("Unable to load the clinical notes editor. Please try again.");
            }
        });
});
