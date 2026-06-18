---
name:          "SPEC.md"
description:   "專案技術規格書"
created_date:  "2026/06/18 10:00:00"
modified_date: "2026/06/18 10:00:00"
project_version: "1.0.0"
document_version: "1.0.0"
agent_sign: ['mimas9107', 'gemini cli/gemini-2.0-flash-exp']
---

# Technical Specification

## Overview
This project is a Cloudflare Worker that acts as a keep-alive service. It pings a target URL at regular intervals (triggered by external services like UptimeRobot) to ensure the target service remains active.

## Architecture
- **Platform**: Cloudflare Workers
- **Runtime**: Node.js compatible
- **Entry Point**: `src/index.js`

## Requirements
1. **HTTP Methods**: Support `GET` and `HEAD`. Reject all other methods with `405 Method Not Allowed`.
2. **Environment Variable**: Use `TARGET_URL` to define the ping destination.
3. **Safety**: 
    - Skip action if `TARGET_URL` is not set.
    - Prevent infinite self-calls using the `x-self-call` HTTP header.
4. **Response**: Return a JSON response with the status of the ping and a preview of the response.

## Integration
- **UptimeRobot**: Can be configured to ping this worker via `HEAD` requests.
