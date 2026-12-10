# Publishing

Release the Python core to PyPI first and verify its public version. The Marketplace
workflow installs that exact public core in a clean Python environment, tests it
in a real VS Code extension host, and packages a VSIX before the separate publish
job. GitHub tags and releases do not automatically publish extensions.

An owner of the existing Marketplace publisher `OrangeX4` must set up a
[Trusted Publishing policy](https://marketplace.visualstudio.com/manage/publishers/):

- Policy name: Typst Calculator release
- Repository owner: `OrangeX4`
- Repository: `vscode-typst-sympy-calculator`
- Workflow filename: `publish-marketplace.yml`
- Environment: `marketplace`

Configure the GitHub environment `marketplace` to allow only protected release
branches and require review where available. The official
[Marketplace Trusted Publishing instructions](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing)
describe this OIDC setup. No PAT or other repository secret is needed.

After reviewing and merging version/changelog updates, dispatch **Publish VS Code
extension** on `main` with the exact extension version and the publicly released
core version. Leave `publish` disabled for a verification build, then explicitly
enable it when dispatching the reviewed release. The publish job uploads only
the VSIX produced by the preceding successful build.

Verify the live Marketplace version afterward.
