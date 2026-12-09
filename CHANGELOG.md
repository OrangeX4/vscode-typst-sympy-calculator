# Changelog

## 0.6.0

- Do not install or upgrade Python packages during extension activation.
- Use the configured interpreter directly, including paths containing spaces.
- Show useful startup diagnostics in the Typst Sympy Calculator Output channel.
- Respect VS Code workspace trust; the extension is unavailable in restricted
  workspaces because calculator features can execute Python from trusted documents.
- Support the fixes in the accompanying `typst-sympy-calculator` 0.7.0 release,
  including the `dot` operator and modern Python support.

VS Code 1.57 or newer is required. Configure a Python 3.9+ environment and
install `typst-sympy-calculator` 0.7.0 (once published) and Flask in that
interpreter, then reload VS Code. Existing commands and keybindings are unchanged.
