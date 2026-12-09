const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const Module = require('node:module')
const { test } = require('node:test')

function fixture(isTrusted) {
    const child = new EventEmitter()
    child.stdout = new EventEmitter()
    child.stderr = new EventEmitter()
    child.kill = () => {
        child.killed = true
        child.emit('exit', 0)
    }
    const launches = []
    const errors = []
    const output = []
    const fakeVscode = {
        workspace: {
            isTrusted,
            getConfiguration: () => ({ get: () => '/test/path with spaces/python' })
        },
        window: {
            createOutputChannel: () => ({
                append: text => output.push(text),
                appendLine: text => output.push(text),
                show() {},
                dispose() {}
            }),
            showErrorMessage: text => {
                errors.push(text)
                return Promise.resolve()
            }
        },
        commands: {
            registerCommand: () => ({ dispose() {} })
        }
    }
    const load = Module._load
    Module._load = function (request, ...args) {
        if (request === 'vscode') return fakeVscode
        if (request === 'child_process') {
            return {
                spawn: (...argv) => {
                    launches.push(argv)
                    return child
                }
            }
        }
        return load.call(this, request, ...args)
    }
    const context = { subscriptions: [], asAbsolutePath: path => path }
    try {
        delete require.cache[require.resolve('../extension')]
        const extension = require('../extension')
        extension.activate(context)
        return { extension, child, launches, errors, output }
    } finally {
        Module._load = load
    }
}

test('untrusted workspaces do not launch the interpreter', () => {
    const { extension, launches } = fixture(false)
    assert.equal(launches.length, 0)
    extension.deactivate()
})

test('starts only the configured interpreter with the server script', () => {
    const { extension, launches, errors } = fixture(true)
    assert.deepEqual(launches, [['/test/path with spaces/python', ['server.py']]])
    extension.deactivate()
    assert.equal(errors.length, 0)
})

test('reports startup diagnostics', () => {
    const { child, errors, output } = fixture(true)
    child.stderr.emit('data', Buffer.from('Python dependency unavailable'))
    child.emit('exit', 1)
    assert.equal(errors.length, 1)
    assert.ok(output.includes('Python dependency unavailable'))
})
