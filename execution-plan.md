# AI Code Evaluator & PR Reviewer - MVP Execution Plan

## Goal

Build an AI-powered Code Evaluator capable of reviewing:

- GitHub Pull Requests
- GitHub PR URLs
- Uploaded Project ZIPs
- Uploaded Source Files
- Pasted Code Snippets

The application should combine deterministic static analysis with AI-powered review to generate accurate, actionable code review reports.

The architecture should remain modular and extensible for future enterprise features.

---

# MVP Scope

## Supported Inputs

- Paste Code
- Upload Single File
- Upload Project ZIP
- GitHub PR URL
- GitHub Repository + PR Number

---

## Supported Languages

Initial Version

- JavaScript
- TypeScript

Future

- Python
- Java
- Go
- C#

---

# Core Features

## Static Analysis

Run before any AI agent.

Tools

- ESLint
- TypeScript Compiler
- Semgrep

Purpose

- Detect deterministic issues
- Reduce AI hallucinations
- Provide findings to AI agents

---

## AI Multi-Agent Review

Three specialized agents review the same codebase using shared context.

### 1. Bug Agent

Responsible for

- Logic errors
- Runtime issues
- Null/undefined checks
- Async issues
- Exception handling
- Edge cases
- Incorrect conditions

---

### 2. Security Agent

Responsible for

- SQL Injection
- XSS
- Command Injection
- Authentication issues
- Authorization issues
- Secrets
- Unsafe APIs
- Input validation

---

### 3. Code Quality Agent

Responsible for

- Maintainability
- Readability
- SOLID
- DRY
- Complexity
- Naming
- Performance improvements
- Refactoring suggestions
- Best practices

---

## Review Orchestrator

Responsible for

- Building shared review context
- Invoking all review agents
- Running agents in parallel
- Collecting findings
- Removing duplicates
- Ranking findings
- Generating final report

---

# GitHub PR Review

Support

- GitHub PR URL
- Repository + PR Number

Workflow

- Fetch PR
- Fetch changed files
- Parse diff
- Build context
- Review changed code only
- Generate inline findings
- Generate overall summary

Support

- Public repositories
- Private repositories through GitHub OAuth

Do not require Personal Access Tokens.

---

# File Review

Support

- Single file upload
- Paste code

Generate

- Overall score
- Issues
- Suggestions
- Improved code snippets

---

# Project Review

Support

- ZIP upload

Automatically

- Extract project
- Resolve dependencies
- Build context
- Review requested files

No manual upload of related files should be required.

---

# Out of Scope (MVP)

Do NOT implement

- Knowledge Graph
- Vector Database
- Embeddings
- Repository-wide RAG
- Historical learning
- CI/CD integrations
- IDE plugins
- Auto-fix commits
- Automatic PR approval
- Test generation
- Documentation generation
- Architecture review agent

The system should be designed so these can be added later.

---

# High-Level Architecture

Input

↓

Language Detection

↓

Source Loader

↓

AST Parser

↓

Static Analysis

↓

Context Builder

↓

Review Orchestrator

├── Bug Agent

├── Security Agent

└── Code Quality Agent

↓

Finding Aggregator

↓

Severity Ranking

↓

Final Report

---

# Context Builder

The Context Builder should NOT use

- Vector Database
- Embeddings
- Knowledge Graph

Instead it should

- Parse AST
- Resolve imports
- Resolve exports
- Resolve symbols
- Load referenced interfaces
- Load referenced types
- Load parent classes
- Load helper utilities
- Load related files

Only include files actually required for understanding the changed code.

The dependency graph should exist only in memory during evaluation.

Limit

- Dependency traversal depth
- Maximum token budget

---

# Review Strategy

## Paste Code

Review only pasted code.

---

## Uploaded File

Review uploaded file only.

---

## Uploaded ZIP

Automatically discover related files.

Review requested file with project context.

---

## GitHub PR

Review ONLY changed files.

Automatically load related dependencies.

Never review the entire repository.

---

# Technology Stack

## Frontend

- Next.js
- TypeScript
- TailwindCSS
- shadcn/ui

---

## Backend

- Node.js
- Express
- TypeScript

---

## LLM

Provider abstraction.

Initial provider

- Gemini

Future

- OpenAI
- Claude

---

## GitHub

- GitHub REST API
- GitHub OAuth

---

## Parser

- ts-morph
- TypeScript Compiler API

---

## Static Analysis

- ESLint
- TypeScript Compiler
- Semgrep

---

## Database

- PostgreSQL

---

## Cache (Optional)

- Redis

---

# Suggested Project Structure

backend/

    src/

        controllers/

        services/

        orchestrator/

        agents/

            bug/

            security/

            code-quality/

        providers/

            github/

            llm/

            parser/

            static-analysis/

        context-builder/

        aggregator/

        utils/

frontend/

    src/

        app/

        components/

        hooks/

        services/

        types/

shared/

---

# Backend Modules

## Input Module

Responsible for

- Paste code
- File upload
- ZIP upload
- PR URL parsing

---

## GitHub Module

Responsible for

- OAuth
- Repository access
- PR retrieval
- Diff retrieval
- Changed files

---

## Parser Module

Responsible for

- AST generation
- Import extraction
- Symbol resolution
- Export resolution

---

## Context Builder

Responsible for

- Dependency traversal
- Related file discovery
- Shared review context

---

## Static Analysis Module

Responsible for

- ESLint
- TypeScript
- Semgrep

Normalize outputs.

---

## Review Orchestrator

Responsible for

- Executing agents
- Running agents concurrently
- Passing shared context
- Collecting responses

---

## Bug Agent

Reviews

- Bugs
- Runtime risks
- Edge cases

---

## Security Agent

Reviews

- Security vulnerabilities
- Authentication
- Authorization
- Unsafe APIs

---

## Code Quality Agent

Reviews

- Maintainability
- Performance suggestions
- Readability
- Best practices

---

## Finding Aggregator

Responsible for

- Merge findings
- Remove duplicates
- Assign severity
- Assign confidence
- Generate summary

---

# Frontend Pages

- Home
- Upload Review
- GitHub Review
- Results
- Settings

---

# Results Page

Display

Overall Quality Score

Review Summary

Grouped Findings

- Bugs
- Security
- Code Quality

Each finding should include

- Severity
- Confidence
- File
- Line Number
- Description
- Explanation
- Suggested Fix
- Code Snippet

---

# Initial Scoring

Generate heuristic scores

- Overall
- Security
- Maintainability
- Performance
- Readability

Scores can evolve later.

---

# Development Phases

## Phase 1

- Project setup
- Folder structure
- Shared types
- Configuration

---

## Phase 2

Frontend

- Navigation
- Upload UI
- GitHub Review UI
- Results UI

---

## Phase 3

Backend Foundation

- Express
- File upload
- ZIP upload
- GitHub OAuth
- GitHub PR integration

---

## Phase 4

Parser & Context Builder

- AST parsing
- Symbol resolution
- Dependency traversal
- Context generation

---

## Phase 5

Static Analysis

- ESLint
- TypeScript
- Semgrep
- Normalize findings

---

## Phase 6

LLM Integration

- Provider abstraction
- Gemini integration
- Prompt templates

---

## Phase 7

Multi-Agent Review

- Bug Agent
- Security Agent
- Code Quality Agent
- Review Orchestrator
- Finding Aggregator

---

## Phase 8

Reporting

- Scores
- Markdown report
- HTML report
- GitHub-style review output

---

## Phase 9

Final Polish

- Error handling
- Loading states
- Performance optimization
- Documentation
- Testing

---

# Coding Principles

- TypeScript everywhere
- SOLID principles
- Clean Architecture
- Dependency Injection where appropriate
- Provider Pattern
- Modular components
- Reusable services
- Strong typing
- Easy extensibility

Every module should be independently replaceable without impacting the rest of the system.