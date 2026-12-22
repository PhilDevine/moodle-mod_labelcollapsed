define('mod_labelcollapsed/toggler', [], function() {
    // Observe the unconstrained inner body, not the animated height.
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(entries => {
        entries.forEach(({target: inner}) => {
            const panel = inner.parentElement;
            if (panel && panel.classList.contains('show')) {
                panel.style.maxHeight = inner.offsetHeight + 'px';
            }
        });
    });

    const init = () => {
        document.querySelectorAll('.modtype_labelcollapsed .lc_section').forEach(header => {
            if (header.dataset.initialized === 'true') return;
            header.dataset.initialized = 'true';

            const container = header.closest('.modtype_labelcollapsed');
            const targetSelector = header.getAttribute('data-target');
            const target = container.querySelector(targetSelector);
            if (!target) return;
            const inner = target.querySelector(':scope > .lc-content-inner');
            if (resize && inner) {
                resize.observe(inner);
            }

            header.addEventListener('click', () => {
                const isShown = target.classList.contains('show');

                if (isShown) {
                    target.classList.remove('show');
                    target.style.maxHeight = null;
                    header.classList.remove('show');
                    header.setAttribute('aria-expanded', 'false');
                } else {
                    target.classList.add('show');
                    target.style.maxHeight = target.scrollHeight + 'px';
                    header.classList.add('show');
                    header.setAttribute('aria-expanded', 'true');
                }
            });
        });
    };
    return { init };
});
