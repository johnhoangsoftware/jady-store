# Development Setup Checklist

## Environment Setup

### System Requirements
- [ ] Minimum Node.js version: [version]
- [ ] Minimum Python version: [version]
- [ ] Git installed and configured
- [ ] Docker installed (if required)
- [ ] Required development tools available

### Repository Setup
- [ ] Repository cloned to local machine
- [ ] Correct branch checked out (main/develop)
- [ ] Submodules initialized (if applicable)
- [ ] .gitignore properly configured
- [ ] Git hooks installed (pre-commit, etc.)

## Dependency Installation

- [ ] Run package manager install (`npm install`, `pip install`, etc.)
- [ ] Verify all dependencies installed without errors
- [ ] Check for security vulnerabilities: `npm audit`
- [ ] Lock files committed (package-lock.json, etc.)

## Environment Configuration

- [ ] `.env` or `.env.local` file created
- [ ] Environment variables documented in `.env.example`
- [ ] Database connection string configured
- [ ] API endpoints configured for local development
- [ ] Secrets/credentials securely stored (never in repo)
- [ ] Feature flags configured if applicable

## Build & Test

- [ ] Build process works locally: `npm run build` or equivalent
- [ ] No build errors or warnings
- [ ] Test suite runs: `npm test` or equivalent
- [ ] All tests pass locally
- [ ] Code linting passes: `npm run lint` or equivalent
- [ ] Code formatting correct: `npm run format` or equivalent
- [ ] Type checking passes (if applicable): `tsc --noEmit`

## Development Server

- [ ] Development server starts: `npm run dev` or equivalent
- [ ] Application accessible at `http://localhost:PORT`
- [ ] Hot reload/HMR working (if applicable)
- [ ] No console errors on startup
- [ ] All features accessible in dev mode

## Database Setup

- [ ] Database created/configured
- [ ] Migrations run: `npm run migrate` or equivalent
- [ ] Test data seeded (if applicable)
- [ ] Database connection verified
- [ ] Backup strategy documented

## IDE/Editor Configuration

- [ ] IDE/Editor installed (VS Code, etc.)
- [ ] Project-specific extensions installed
- [ ] `.editorconfig` respected by editor
- [ ] Code formatting on save configured
- [ ] Linting errors visible in editor
- [ ] Debugger configured (if applicable)

## Documentation Review

- [ ] README.md read and understood
- [ ] CONTRIBUTING.md reviewed
- [ ] Architecture documentation reviewed
- [ ] API documentation available
- [ ] Code style guide reviewed
- [ ] Common issues/troubleshooting reviewed

## Pre-Commit Setup

- [ ] Git hooks configured
- [ ] Pre-commit checks configured
- [ ] Linting runs before commit
- [ ] Tests can be run before commit (optional)

## First Feature Development

- [ ] Create feature branch from main: `git checkout -b feature/name`
- [ ] Make a small test change
- [ ] Verify build still works
- [ ] Verify tests still pass
- [ ] Commit and push to verify CI/CD pipeline
- [ ] Create draft PR to validate workflow

## Verification

- [ ] Development environment fully operational
- [ ] Can build and run tests without issues
- [ ] Can start development server
- [ ] Ready to begin development
- [ ] Know who to ask for help if issues arise

## Troubleshooting Resources

- [ ] Troubleshooting guide exists at: [path]
- [ ] Common issues documented
- [ ] Team Slack/chat channel for questions
- [ ] Setup buddy assigned (for new team members)

---

## Completed By

Developer Name: ___________________  
Date: ___________________  

Setup Buddy (if applicable): ___________________  
Date: ___________________  
