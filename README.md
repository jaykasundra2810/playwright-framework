# Playwright OrangeHRM Test Automation Framework

[![Playwright](https://img.shields.io/badge/Playwright-1.58+-blue.svg)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-ISC-green.svg)](LICENSE)

A production-ready Playwright framework for end-to-end testing of [OrangeHRM](https://www.orangehrm.com/). Built with Page Object Model (POM), TypeScript, and industry best practices.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers (first time only)
npx playwright install chromium

# 3. Run all tests
npm test

# 4. View HTML report
npm run report
```

---

## Table of Contents

- [Project Overview](#1-project-overview)
- [Prerequisites](#2-prerequisites)
- [Installation](#3-installation)
- [Running Tests](#4-running-tests)
- [Reporting](#5-reporting)
- [Folder Structure](#6-folder-structure)
- [Automated Test Scenarios](#7-automated-test-scenarios)
- [Configuration](#8-configuration)
- [Framework Conventions](#9-framework-conventions)
- [Troubleshooting](#10-troubleshooting)

---

## 1. Project Overview

This framework provides:

- **Page Object Model (POM)** – Maintainable, scalable test structure
- **Storage State Authentication** – Login once, reuse session across tests
- **Parallel Execution** – Tests run in parallel for faster feedback
- **Multiple Reporters** – HTML, Allure, Smart Reporter
- **TypeScript** – Type safety and better IDE support
- **Centralized Config** – Test data paths, base URL in one place

**Application Under Test:** [OrangeHRM Demo](https://opensource-demo.orangehrmlive.com)

---

## 2. Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 18+ |
| npm | 9+ |
| Java | 11+ (for Allure report generation) |

---

## 3. Installation

```bash
# Clone and enter project
cd Playwright_orangehrm_project

# Install dependencies
npm install

# Install Playwright browsers (Chromium required)
npx playwright install chromium
```

---

## 4. Running Tests

### NPM Scripts

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm run test:login` | Run login tests only |
| `npm run test:headed` | Run with visible browser |
| `npm run report` | Open Playwright HTML report |
| `npm run report:smart` | Open Smart Reporter (trends, flakiness, comparison) |

### Playwright Commands

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/addEmployee.spec.ts

# Run with UI mode (interactive)
npx playwright test --ui

# Run headed (see browser)
npx playwright test --headed

# Run specific project
npx playwright test --project=chromium-authenticated

# Override worker count (CLI wins over playwright.config.ts)
npx playwright test --workers=8
```

### Parallel execution

- **Local:** Default **2 workers** — the demo logs in as the **same Admin** everywhere; more parallel browsers often **invalidate each other’s session** (sudden redirect to `/auth/login`), which caused failures in `addEmployee`, `updateDetails`, `updateQualifications`, etc. Increase deliberately: `PLAYWRIGHT_WORKERS=4 npx playwright test` if your environment tolerates it.
- **Waits:** `waitForPageStable` (`load` + spinner) replaces `networkidle` to avoid **5-minute** hangs under load.
- **CI:** `workers` is **2** when `CI` is set (stable, cheaper runners).
- **Auth file safety:** Saving `playwright/.auth/user.json` from setup or from tests that restore Admin uses a **cross-process lock** (`utils/authStorageLock.ts`) so parallel workers cannot corrupt the same file.
- **Stale `user.json`:** The `page` fixture calls **`ensureAdminDashboardOrLogin`** — if the saved session is dead, it logs in again as Admin so tests don’t hang on `waitForURL(/dashboard/)`.
- **Override:** Pass `--workers=N` to scale up or down without changing tests.

### Test Projects

| Project | Purpose |
|---------|---------|
| `setup` | Runs auth setup, saves storage state |
| `chromium` | Login tests (unauthenticated) |
| `chromium-authenticated` | All other tests (uses saved auth) |

---

## 5. Reporting

All reports are consolidated under the `reports/` folder.

| Report | Location | How to View |
|--------|----------|-------------|
| **Playwright HTML** | `reports/html/` | `npm run report` |
| **Smart Reporter** | `reports/smart/smart-report.html` | Enable with `PW_SMART_REPORTER=1` during test run, then `npm run report:smart` |
| **Allure** | `reports/allure-report/` | See below |
| **Test artifacts** | `reports/test-results/` | Screenshots, videos, traces |

### Smart Reporter (optional)

It is **off by default** — in parallel runs it could throw **ENOENT** when reading failure screenshots. To record Smart Report data:

```powershell
# PowerShell — run tests with Smart Reporter attached
$env:PW_SMART_REPORTER='1'
npx playwright test
npm run report:smart
```

Smart Reporter provides flakiness detection, trend charts, run comparison, and trace viewer. **History:** Keeps the last **10 runs** in `reports/smart/test-history.json`.

**History:** Each test run adds one entry. The last 10 runs are kept automatically (today, tomorrow, next week—whenever you run). No need to run repeatedly.

### Allure Report

**Prerequisite:** Install [Allure Report](https://allurereport.org/docs/install/) (requires Java).

```bash
# Generate report (after running tests)
npm run allure:generate

# Open report
npm run allure:open
```

---

## 6. Folder Structure

```
project-root/
├── config/                 # Test data paths, selectors, configuration
├── dataFactory/            # Test data factories (getData methods)
├── dataObjects/            # Data models (interfaces only)
├── enums/                  # Fixed value sets (UserType, UserRole, etc.)
├── fixtures/               # Playwright fixtures (page objects, test data)
├── pages/                  # Page Object Model (one page per class)
├── testData/               # Static data (users.json, images)
├── tests/                  # End-to-end test scenarios
├── utils/                  # Reusable helpers (elementHelper, sortValidation)
├── reports/                # All reports (generated)
│   ├── html/               # Playwright HTML report
│   ├── smart/              # Smart Reporter
│   ├── allure-results/     # Allure raw results
│   ├── allure-report/      # Allure HTML report
│   └── test-results/       # Screenshots, videos, traces
├── playwright.config.ts
├── global-setup.ts
├── global-teardown.ts
└── README.md
```

---

## 7. Automated Test Scenarios

Use **meaningful spec file names** (e.g. `login.spec.ts`, `userManagementSearch.spec.ts`) for POC naming conventions. Inside each file, `test('...')` titles are **plain-language descriptions** (readable in reports).

| Test file | Test title (as in code) |
|-----------|-------------------------|
| `login.spec.ts` (3 tests) | **Not duplicates** — three scenarios: invalid login, valid login, logout (*one scenario per test* guideline). |
| `login.spec.ts` | Verify that an error message is shown when logging in with invalid credentials |
| `login.spec.ts` | Verify that valid credentials log the user in and redirect to the dashboard |
| `login.spec.ts` | Verify that logout returns the user to the login page |
| `addEmployee.spec.ts` | Verify that a new employee appears in the list and has no Admin access when logged in |
| `newSystemUser.spec.ts` | Verify that a new system user can be created and can log in with the assigned credentials |
| `recruitment.spec.ts` | Verify recruitment candidate flow: add, view, search, edit, and delete |
| `updateDetails.spec.ts` | Verify that personal details can be updated on My Info and saved correctly |
| `updateQualifications.spec.ts` | Verify that qualifications can be added under My Info and display correctly in each section |
| `updateEmployeeJobDetails.spec.ts` | Verify that an admin can update employee job details and the employee sees them after login |
| `changeProfilePicture.spec.ts` | Verify that the user can add or update their profile picture in My Info |
| `userManagementSearch.spec.ts` | Verify that User Management search filters results correctly for each filter field |
| `userManagementSorting.spec.ts` | Verify that User Management table sorting works correctly for all sortable columns |

---

## 8. Configuration

| Setting | Location | Description |
|--------|----------|-------------|
| Base URL | `playwright.config.ts` | `https://opensource-demo.orangehrmlive.com` |
| Credentials | `testData/users.json` | validUser, invalidUser |
| Test data paths | `config/testDataPaths.ts` | PROFILE_PICTURE_PATH, ATTACHMENT_FILE_PATH, USERS_JSON_PATH |
| Timeout | `playwright.config.ts` | 300000ms (5 min) per test |
| Workers (parallel) | `playwright.config.ts` | CI: 2; local: default cap **2** (shared Admin session); `PLAYWRIGHT_WORKERS` or `--workers` to override |

---

## 9. Framework Conventions

### Tests
- One feature per file, one scenario per test; **spec file names** follow POC naming (e.g. `login.spec.ts`, `addEmployee.spec.ts`)
- **Test titles** in `test('...')` use clear, spaced sentences for readability in HTML/Allure reports
- Assertions only in test files
- No locators or direct `page` actions (except navigation checks where needed)
- All UI interactions via Page Objects

### Pages
- One page per class
- Private locators, meaningful action names
- No assertions in Page Objects

### Data
- `testData/` – JSON, images only
- `dataObjects/` – Properties only, no logic
- `dataFactory/` – `getData()` methods

---

## 10. Troubleshooting

| Issue | Solution |
|-------|----------|
| **Blank page after auth** | Ensure `chromium-authenticated` runs after `setup`. Page fixture navigates to dashboard automatically. |
| **Allure generate fails** | Install Allure CLI and Java. Use `allure generate ./reports/allure-results --output ./reports/allure-report` |
| **Smart Reporter ENOENT** | Global setup creates `reports/smart/`. Re-run tests. |
| **Tests timeout** | Increase timeout in `playwright.config.ts` or check network/application availability |
| **Many failures at ~5 min in parallel** | Often `networkidle` (now replaced) or **session kick-out**: too many workers + one Admin user. Use default **2 workers** or `PLAYWRIGHT_WORKERS=1`. |
| **Redirect to login mid-test** | Same cause: parallel Admin sessions on the shared demo. Lower workers or run against a dedicated env with isolated users. |
| **`newSystemUser` stuck on login / 5m timeout** | Save can redirect to `/auth/login` before the success toast; the suite **races toast vs login** (bounded wait) and **retries once** after `ensureAdminDashboardOrLogin`. If it still fails, use `PLAYWRIGHT_WORKERS=1`. |
| **Browsers not found** | Run `npx playwright install chromium` |

---

## Maintenance

- Update dependencies: `npm update`
- Update Playwright browsers: `npx playwright install`
- Keep `testData/users.json` credentials valid for the demo site
