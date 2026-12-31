# Security policy

snarAgent is alpha software, not a hardened production security boundary. The latest main branch is maintained on a best-effort basis.

- Inputs and outputs stay in memory unless the user explicitly reads or saves files.
- Alpha tools do not execute arbitrary commands, visit URLs or access the network.
- Tool names are allowlisted; approval must be explicit and plans are bounded.
- The local preview binds to loopback and serves a fixed file allowlist.
- The browser uses textContent for untrusted text, CSP and no third-party scripts.
- Audit events exclude raw text. CLI JSON and saved results contain user-provided data; review before sharing. Redaction is not comprehensive.
- Extensions and source code are trusted, not sandboxed. Do not execute unreviewed contributor code with access to important accounts or files.

Report vulnerabilities via GitHub private vulnerability reporting if enabled or a private maintainer contact available on the profile. If neither exists, open an issue requesting a private reporting channel without vulnerability details. Include version, synthetic reproduction, impact and possible remediation. Never publish credentials or exploitation details in an issue.

Future model providers must be opt-in; remote data transfer, write actions and credentials need clear approval, tool isolation and scoped permissions.
