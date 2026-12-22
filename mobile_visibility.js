// The status itself is server-rendered. Never move an app-owned component.
(function() {
    const key = 'labelcollapsedStatus37';
    if (document.documentElement.dataset[key]) {
        return;
    }
    document.documentElement.dataset[key] = '1';
    const copy = 'lc-native-status-copy';
    const label = '.lc-mobile > summary .lc-app-status-text';
    const cardSelector = 'core-course-module, core-course-module-item, ion-item.labelcollapsed-app-handler';
    const normalise = el => el.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    const sync = () => {
        const keep = new Set();
        const locks = new Set();
        document.querySelectorAll('.lc-mobile > summary .lc-app-lock').forEach(slot => {
            const details = slot.closest('details');
            const card = slot.closest('core-course-module, core-course-module-item') ||
                slot.closest('.labelcollapsed-app-handler, ion-item');
            if (!card || card.querySelectorAll('details.lc-mobile').length !== 1) { return; }
            const lock = Array.from(card.querySelectorAll('ion-icon')).find(node =>
                !details.contains(node) &&
                !node.closest('core-course-module-completion, button, ion-button, a') &&
                /^(lock-closed(-outline|-sharp)?|lock(-closed)?|fas-lock|fa-lock)$/.test(node.getAttribute('name') || ''));
            if (lock) {
                locks.add(lock);
                const name = lock.getAttribute('name');
                if (slot.dataset.lockName !== name) {
                    const icon = document.createElement('ion-icon');
                    icon.setAttribute('name', name);
                    slot.replaceChildren(icon);
                    slot.dataset.lockName = name;
                }
                lock.classList.add('lc-native-lock-copy');
            } else if (slot.dataset.lockName) {
                slot.replaceChildren();
                delete slot.dataset.lockName;
            }
        });
        document.querySelectorAll('.lc-native-lock-copy').forEach(node => {
            if (!locks.has(node)) { node.classList.remove('lc-native-lock-copy'); }
        });
        document.querySelectorAll(label).forEach(status => {
            const details = status.closest('details');
            const card = status.closest('core-course-module, core-course-module-item') ||
                status.closest('.labelcollapsed-app-handler, ion-item');
            if (!card || !details || card.querySelectorAll('details.lc-mobile').length !== 1 ||
                    !status.getClientRects().length) {
                return;
            }
            const text = normalise(status);
            if (!text) {
                return;
            }
            const candidates = card.querySelectorAll('ion-badge, .badge, .core-badge, ' +
                '.core-module-availability, .core-availabilityinfo, .availabilityinfo, ' +
                'core-course-module-availability, core-module-availability, ion-chip, .core-course-module-availability, span');
            for (const node of candidates) {
                if (details.contains(node) || node.contains(details) ||
                        node.closest('button, a, ion-button, [role="button"], core-course-module-completion') ||
                        node.querySelector('button, a, ion-button, input, [role="button"], core-course-module-completion') ||
                        normalise(node) !== text) {
                    continue;
                }
                keep.add(node);
                node.classList.add(copy);
                break;
            }
        });
        document.querySelectorAll('.' + copy).forEach(node => {
            if (!keep.has(node)) {
                node.classList.remove(copy);
            }
        });
    };
    let pending = false;
    const schedule = () => {
        if (!pending) {
            pending = true;
            requestAnimationFrame(() => {
                pending = false;
                sync();
            });
        }
    };
    const observer = new MutationObserver(records => {
        for (const record of records) {
            const parent = record.target.nodeType === 1 ? record.target : record.target.parentElement;
            const card = parent && parent.closest(cardSelector + ', .labelcollapsed-app-handler');
            if (card && card.querySelector('.lc-mobile, .' + copy)) {
                schedule();
                return;
            }
            for (const node of record.addedNodes) {
                if (node.nodeType === 1 && (node.matches('.lc-mobile') || node.querySelector('.lc-mobile'))) {
                    schedule();
                    return;
                }
            }
        }
    });
    observer.observe(document.documentElement, {childList: true, subtree: true, characterData: true});
    document.addEventListener('ionViewDidEnter', schedule, true);
    schedule();
})();
