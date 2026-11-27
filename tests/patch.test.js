const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../local/modules/maximapridex.taskchecklistnoautocomplete/js/taskchecklistnoautocomplete.js'), 'utf8');

(async () => {
    const snapshot = { groups: [1], incompleteIds: [2] };
    let completed = 0, defaults = 0, dialogs = 0, dod = 0;
    const runner = {
        async run(s, a, options = {}) {
            if (s.groups.length) { dialogs++; return { state: 'dialog', snapshot: s }; }
            if (options.beforeComplete && !(await options.beforeComplete())) {
                return { state: 'cancelled', error: null, snapshot: s };
            }
            const error = await a.complete();
            return { state: error ? 'failed' : 'success', error, snapshot: s };
        },
    };
    const context = { window: { BX: { Tasks: { V2: { Lib: { checkListCompletionPromptRunner: runner } } } } }, console: { info() {}, warn() {} } };
    vm.runInNewContext(source, context);
    const patched = runner.run;
    vm.runInNewContext(source, context);
    assert.equal(runner.run, patched);
    const actions = { complete: async () => { defaults++; }, completeAsIs: async () => { completed++; return null; } };
    const result = await runner.run(snapshot, actions, { beforeComplete: async () => { dod++; return true; } });
    assert.equal(result.state, 'success');
    assert.equal(result.snapshot, snapshot);
    assert.equal(snapshot.groups.length, 1);
    assert.equal(completed, 1);
    assert.equal(defaults, 0);
    assert.equal(dod, 1);
    assert.equal(dialogs, 0);
    assert.equal((await runner.run(snapshot, actions, { beforeComplete: async () => false })).state, 'cancelled');
    assert.equal(completed, 1);
    const error = new Error('test');
    assert.equal((await runner.run(snapshot, { ...actions, completeAsIs: async () => error })).error, error);
    assert.equal((await runner.run(snapshot, { complete: actions.complete })).state, 'dialog');
    assert.equal(dialogs, 1);
    assert.equal((await runner.run({ groups: [] }, actions)).state, 'success');
    assert.equal(completed, 2);
    console.log('All patch tests passed');
})().catch((error) => { console.error(error); process.exitCode = 1; });
