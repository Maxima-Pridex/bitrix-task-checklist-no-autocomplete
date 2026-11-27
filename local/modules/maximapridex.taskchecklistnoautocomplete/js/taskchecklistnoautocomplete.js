(function () {
    'use strict';

    const marker = Symbol.for('maximapridex.taskchecklistnoautocomplete.patched');
    const extensionName = 'tasks.v2.lib.check-list-completion-prompt';

    function patch(runner) {
        if (!runner || typeof runner.run !== 'function') {
            return false;
        }
        if (runner.run[marker]) {
            return true;
        }

        const originalRun = runner.run;
        const patchedRun = async function (snapshot, actions, options) {
            // Fall back to the original behavior on unsupported Bitrix versions.
            if (!snapshot || !Array.isArray(snapshot.groups) ||
                !actions || typeof actions.completeAsIs !== 'function') {
                console.warn('[TaskChecklistNoAutocomplete] Unsupported completion flow; using Bitrix defaults');
                return originalRun.call(this, snapshot, actions, options);
            }

            // Use the native no-dialog branch and preserve beforeComplete (DoD).
            const result = await originalRun.call(
                this,
                { ...snapshot, groups: [] },
                { ...actions, complete: actions.completeAsIs },
                options
            );
            return Object.freeze({ ...result, snapshot });
        };

        Object.defineProperty(patchedRun, marker, { value: true });
        runner.run = patchedRun;
        console.info('[TaskChecklistNoAutocomplete] Patch enabled');
        return true;
    }

    function start() {
        try {
            const bx = window.BX;
            if (patch(bx?.Tasks?.V2?.Lib?.checkListCompletionPromptRunner)) {
                return;
            }
            if (typeof bx?.Runtime?.loadExtension !== 'function') {
                console.warn('[TaskChecklistNoAutocomplete] Bitrix runtime unavailable');
                return;
            }
            bx.Runtime.loadExtension(extensionName).then((extension) => {
                if (!patch(extension?.checkListCompletionPromptRunner)) {
                    console.warn('[TaskChecklistNoAutocomplete] Checklist runner unavailable');
                }
            }).catch((error) => console.warn('[TaskChecklistNoAutocomplete] Extension load failed', error));
        } catch (error) {
            console.warn('[TaskChecklistNoAutocomplete] Patch failed', error);
        }
    }

    if (window.BX) {
        start();
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
