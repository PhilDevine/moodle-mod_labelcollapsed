// Early presentation only. The AMD module still handles events and dynamic updates.
(() => {
    'use strict';
    // Use the theme's active rows. Never move the Moodle dropdown or rebuild its grid.
    const positionStatus = grid => {
        if (!grid || !grid.style) {
            return;
        }
        const badge = grid.querySelector(':scope > .activity-badges');
        const content = grid.querySelector(':scope > .activity-altcontent');
        if (!badge || !content) {
            return;
        }
        const rows = getComputedStyle(grid).gridTemplateAreas.match(/"[^"]+"/g) || [];
        const find = name => rows.findIndex(line => line.slice(1, -1).split(/\s+/).includes(name));
        const body = find('altcontent');
        const status = find('visibility');
        const swap = body >= 0 && status > body;
        for (const [node, area] of [[badge, 'altcontent'], [content, 'visibility']]) {
            if (swap) {
                node.style.setProperty('grid-row', area, 'important');
                node.dataset.lcRow = area;
            } else if (node.dataset.lcRow) {
                node.style.removeProperty('grid-row');
                delete node.dataset.lcRow;
            }
        }
    };
    const selector = '.modtype_labelcollapsed .lc-preview-tools';
    const prepare = tools => {
        const row = tools.closest('.modtype_labelcollapsed');
        if (!row || !tools.isConnected) {
            return;
        }
        positionStatus(tools.closest('.activity-grid'));
        const name = row.querySelector('.activityname .instancename, .activityname a.aalink:not([data-action="edit"])') ||
            row.querySelector('.instancename');
        if (!name || tools.contains(name)) {
            return;
        }
        const title = name.closest('a') || name.querySelector('a') || name;
        const editable = title.closest('.inplaceeditable') || title;
        const parent = editable.parentElement;
        parent.classList.add('labelcollapsed-edit-row');
        title.classList.add('lc-preview-toggle', 'h5');
        const badge = tools.querySelector('.labelcollapsed-edit-badge');
        if (badge) {
            parent.insertBefore(badge, editable);
        }
        if (!title.querySelector(':scope > .lc-preview-arrow')) {
            const arrow = document.createElement('span');
            arrow.className = 'lc-preview-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            title.appendChild(arrow);
        }
    };
    const observer = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node.nodeType !== 1) {
                    continue;
                }
                if (node.matches(selector)) {
                    prepare(node);
                } else if (node.matches('.lc-preview, .labelcollapsed-edit-badge')) {
                    const tools = node.closest('.lc-preview-tools') || node.previousElementSibling;
                    if (tools && tools.matches(selector)) {
                        prepare(tools);
                    }
                }
            }
        }
    });
    observer.observe(document.documentElement, {childList: true, subtree: true});
    document.querySelectorAll(selector).forEach(prepare);
    if (document.readyState !== 'loading') {
        observer.disconnect();
        return;
    }
    document.addEventListener('DOMContentLoaded', () => {
        observer.disconnect();
        document.querySelectorAll(selector).forEach(prepare);
    }, {once: true});
})();
