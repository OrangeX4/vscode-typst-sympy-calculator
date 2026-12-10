const assert = require('node:assert/strict')
const vscode = require('vscode')

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function waitFor(check, message) {
    for (let attempt = 0; attempt < 100; attempt++) {
        try {
            if (await check()) return
        } catch {
            // The local server may not yet be listening.
        }
        await sleep(100)
    }
    throw new Error(message)
}

async function run() {
    assert.ok(vscode.workspace.isTrusted, 'The synthetic fixture must be trusted')
    const python = process.env.TYPST_CALCULATOR_PYTHON
    assert.ok(python, 'Candidate interpreter was not configured')
    const platform = process.platform === 'darwin' ? 'macos' :
        process.platform === 'win32' ? 'windows' : 'linux'
    await vscode.workspace.getConfiguration('vscode-typst-sympy-calculator')
        .update(platform, python, vscode.ConfigurationTarget.Global)

    const extension = vscode.extensions.getExtension('OrangeX4.vscode-typst-sympy-calculator')
    assert.ok(extension, 'Extension development host did not load the extension')
    await extension.activate()
    await waitFor(async () => {
        const response = await fetch('http://127.0.0.1:7396/version')
        return (await response.json()).data === (process.env.EXPECTED_CORE_VERSION || '0.7.0')
    }, 'The extension did not start the exact candidate backend')

    const fixture = vscode.Uri.joinPath(vscode.workspace.workspaceFolders[0].uri, 'fixture.typ')
    const document = await vscode.workspace.openTextDocument(fixture)
    const editor = await vscode.window.showTextDocument(document)
    editor.selection = new vscode.Selection(0, 1, 0, 8)
    await vscode.commands.executeCommand('vscode-typst-sympy-calculator.equal')
    await waitFor(() => document.lineAt(0).text === '$5 dot 5 = 25$',
        'The real VS Code command did not insert the expected dot result')

    editor.selection = new vscode.Selection(1, 1, 1, 7)
    await vscode.commands.executeCommand('vscode-typst-sympy-calculator.equal')
    await waitFor(() => document.lineAt(1).text === '$exp(0) = 1$',
        'The real VS Code command did not insert the expected exp result')
    console.log('Real VS Code extension host + Python backend integration passed')
}

module.exports = { run }
