(function () {
    "use strict";

    function skeletonMarkup(type, count) {
        count = Math.max(1, Math.min(Number(count) || 4, 12));
        if (type === "cards") {
            return '<div class="mb-skeleton-grid" aria-hidden="true">' + Array.from({ length: count }, function () {
                return '<div class="mb-skeleton-card"><div class="mb-skeleton-card-head"><span class="mb-skeleton-circle"></span><span class="mb-skeleton-line is-medium"></span></div><span class="mb-skeleton-line is-long"></span><span class="mb-skeleton-line is-medium"></span><span class="mb-skeleton-line is-short"></span></div>';
            }).join("") + "</div>";
        }
        return '<div class="mb-skeleton-stack" aria-hidden="true">' + Array.from({ length: count }, function () {
            return '<div class="mb-skeleton-list-item"><span class="mb-skeleton-circle"></span><div class="mb-skeleton-list-copy"><span class="mb-skeleton-line is-medium"></span><span class="mb-skeleton-line is-long"></span></div></div>';
        }).join("") + "</div>";
    }

    window.MbeaLoading = {
        skeletonMarkup: skeletonMarkup,
        showRegion: function (region, type, count) {
            if (!region) return;
            region.setAttribute("aria-busy", "true");
            region.dataset.mbeaLoading = "true";
            region.innerHTML = skeletonMarkup(type, count);
        },
        clearRegion: function (region) {
            if (!region) return;
            region.removeAttribute("aria-busy");
            delete region.dataset.mbeaLoading;
        },
        setButton: function (button, busy, pendingText) {
            if (!button) return;
            if (busy) {
                if (!button.dataset.mbeaOriginalHtml) {
                    button.dataset.mbeaOriginalHtml = button.innerHTML;
                    button.dataset.mbeaWasDisabled = button.disabled ? "true" : "false";
                }
                button.disabled = true;
                button.classList.add("mbea-action-loading");
                button.setAttribute("aria-busy", "true");
                if (pendingText) button.textContent = pendingText;
                return;
            }
            if (button.dataset.mbeaOriginalHtml) {
                button.innerHTML = button.dataset.mbeaOriginalHtml;
                button.disabled = button.dataset.mbeaWasDisabled === "true";
                delete button.dataset.mbeaOriginalHtml;
                delete button.dataset.mbeaWasDisabled;
            }
            button.classList.remove("mbea-action-loading");
            button.removeAttribute("aria-busy");
        },
    };
})();
