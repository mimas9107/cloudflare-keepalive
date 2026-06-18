---
name:          "CHANGELOG.md"
description:   "專案變更日誌"
created_date:  "2026/06/18 10:00:00"
modified_date: "2026/06/18 10:00:00"
project_version: "1.0.0"
document_version: "1.0.0"
agent_sign: ['mimas9107', 'gemini cli/gemini-2.0-flash-exp']
---

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-06-18

### Added
- Initial project implementation for Cloudflare Worker KeepAlive.
- Mandatory documentation files: README.md, CHANGELOG.md, SPEC.md, MEMOIR.md.
- Support for GET and HEAD methods.
- Environment variable `TARGET_URL` support.
- Prevention of infinite self-calls using `x-self-call` header.
