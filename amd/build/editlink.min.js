define('mod_labelcollapsed/editlink', [], function() {
    const bound = new WeakSet();
    const animations = new WeakMap();
    let observer;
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
    const widths = new WeakMap();
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
        entries.forEach(({target, contentRect}) => {
            if (widths.get(target) !== contentRect.width) {
                widths.set(target, contentRect.width);
                positionStatus(target);
                target.querySelectorAll('details.lc-preview').forEach(panel => {
                    const running = animations.get(panel);
                    if (running) {
                        running.animation.finish();
                    }
                });
            }
        });
    });
    const enhance = panel => {
        const row = panel.closest('.modtype_labelcollapsed');
        if (!row) {
            return;
        }
        const grid = panel.closest('.activity-grid');
        if (grid && grid.style) {
            positionStatus(grid);
            if (resize) {
                resize.observe(grid);
            }
        }
        const name = row.querySelector('.activityname .instancename, .activityname a.aalink:not([data-action="edit"])') ||
            row.querySelector('.activityname .lc-preview-toggle, .instancename, ' +
                '.activityname a[href*="/mod/labelcollapsed/view.php"]');
        if (!name || panel.contains(name)) {
            // Keep a working fallback in themes without a native title.
            const summary = panel.querySelector(':scope > summary');
            if (summary && !panel.classList.contains('lc-enhanced')) {
                summary.hidden = false;
            }
            return;
        }
        const title = name.closest('a') || name.querySelector('a') || name;
        const editable = title.closest('.inplaceeditable') || title;
        const parent = editable.parentElement;
        parent.classList.add('labelcollapsed-edit-row');
        const tools = panel.previousElementSibling;
        if (tools && tools.classList.contains('lc-preview-tools')) {
            const badge = tools.querySelector('.labelcollapsed-edit-badge');
            if (badge) {
                parent.insertBefore(badge, editable);
            }
            tools.remove();
        }
        panel.classList.add('lc-enhanced');
        title.classList.add('lc-preview-toggle', 'h5');
        // Keep Moodle's stretched link pseudo-element separate from the rotating icon.
        if (!title.querySelector(':scope > .lc-preview-arrow')) {
            const arrow = document.createElement('span');
            arrow.className = 'lc-preview-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            title.appendChild(arrow);
        }
        title.setAttribute('role', 'button');
        title.tabIndex = 0;
        title.setAttribute('aria-controls', panel.id);
        title.setAttribute('aria-expanded', String(animations.get(panel)?.opening ?? panel.open));
        // A restored name link can point to view.php, which redirects to the course.
        // Only the enhanced heading acts as a button. Leave the pencil and edit URL intact.
        if (title.matches('a')) {
            title.removeAttribute('href');
        }
        if (bound.has(title)) {
            return;
        }
        bound.add(title);
        const toggle = event => {
            const target = document.getElementById(title.getAttribute('aria-controls'));
            if (!target) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            const clip = target.querySelector(':scope > .lc-preview-clip');
            const previous = animations.get(target);
            const opening = !(previous ? previous.opening : target.open);
            const start = target.open && clip ? clip.getBoundingClientRect().height : 0;
            if (previous) {
                previous.animation.cancel();
                animations.delete(target);
            }
            title.setAttribute('aria-expanded', String(opening));
            if (!clip || !clip.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                target.open = opening;
                return;
            }
            target.open = true;
            const end = opening ? clip.getBoundingClientRect().height : 0;
            const animation = clip.animate([{height: start + 'px'}, {height: end + 'px'}], {
                duration: 350,
                easing: 'ease',
                fill: 'both'
            });
            animations.set(target, {animation, opening});
            animation.onfinish = () => {
                if (animations.get(target)?.animation !== animation) {
                    return;
                }
                target.open = opening;
                animations.delete(target);
                animation.cancel();
            };
        };
        title.addEventListener('click', toggle, true);
        title.addEventListener('keydown', event => {
            if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
                toggle(event);
            }
        }, true);
    };
    const init = () => {
        if (observer) {
            return;
        }
        const scan = () => document.querySelectorAll('details.lc-preview').forEach(enhance);
        scan();
        observer = new MutationObserver(records => {
            const panels = new Set();
            records.forEach(({target, addedNodes}) => {
                const row = target.closest('[id^="module-"].modtype_labelcollapsed') ||
                    target.closest('.modtype_labelcollapsed');
                if (row) {
                    row.querySelectorAll('details.lc-preview').forEach(item => panels.add(item));
                }
                addedNodes.forEach(node => {
                    if (node.nodeType === 1) {
                        node.querySelectorAll('details.lc-preview').forEach(item => panels.add(item));
                    }
                });
            });
            panels.forEach(enhance);
        });
        observer.observe(document.body, {subtree: true, childList: true});
    };
    return {init};
});
