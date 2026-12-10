// Run in a separate VS Code profile against an installed candidate Python wheel.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

async function main() {
    const { runTests } = require(process.env.VSCODE_TEST_ELECTRON)
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'typst-calc-host-'))
    const workspace = path.join(profile, 'workspace')
    fs.mkdirSync(workspace)
    fs.writeFileSync(path.join(workspace, 'fixture.typ'), '$5 dot 5$\n$exp(0)$\n')
    try {
        await runTests({
            version: '1.148.0',
            extensionDevelopmentPath: path.resolve(__dirname, '..'),
            extensionTestsPath: path.resolve(__dirname, 'host-integration.js'),
            extensionTestsEnv: {
                TYPST_CALCULATOR_PYTHON: process.env.TYPST_CALCULATOR_PYTHON,
                EXPECTED_CORE_VERSION: process.env.EXPECTED_CORE_VERSION || '0.7.0'
            },
            launchArgs: [
                workspace,
                '--user-data-dir', path.join(profile, 'user-data'),
                '--extensions-dir', path.join(profile, 'extensions'),
                '--disable-extensions',
                '--disable-workspace-trust',
                '--skip-welcome',
                '--skip-release-notes'
            ]
        })
    } finally {
        fs.rmSync(profile, { recursive: true, force: true })
    }
}

main().catch(error => {
    console.error(error)
    process.exitCode = 1
})
