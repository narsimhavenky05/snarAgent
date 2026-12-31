# Contributing to snarAgent

Welcome to a community-built local automation platform! Start by reading an open issue and discussing your proposed change. Small reproducible changes are preferred.

1. Fork and clone the repository.
2. Use Node 20+; no packages are required for development.
3. Create a descriptive feature branch.
4. Implement a focused change, with tests and clear docs.
5. Run npm test, then npm start and exercise the affected workflow locally.
6. Open a pull request with what changed, why, test evidence and security implications.

New tools should be pure, bounded transformations and must not use network, shell, dynamic eval, telemetry or hidden filesystem access. Privileged tool designs require a security review before implementation. Use synthetic fixtures, never upload personal inputs. Document known limitations. If AI assisted your changes, verify and understand them and disclose relevant assistance in the PR.

We welcome documentation, translations, accessibility, tests, reproducible bug reports, and workflow ideas. Contributions are under Apache 2.0.
