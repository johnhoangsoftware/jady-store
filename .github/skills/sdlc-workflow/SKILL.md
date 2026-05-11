---
name: sdlc-workflow
description: 'Complete software development lifecycle guidance for building a Next.js web product from requirements through deployment. Use when turning a product brief into an implementation plan, designing architecture, building features, conducting code review, planning testing, or preparing releases. Includes phase gates, quality criteria, and Next.js-oriented delivery steps.'
argument-hint: 'Specify the phase or outcome: plan, design, implement, test, deploy, review, or nextjs-delivery'
user-invocable: true
---

# Software Development Lifecycle Workflow

Use this skill to take a product brief, turn it into a working Next.js web application, and guide it through planning, architecture, implementation, testing, release, and post-release monitoring.

## Product Context

This workflow is especially suited for the clothing warehouse system described in the PDR:

- Product catalog for clothing items
- Manufacturing stages from cut material to finished goods and sold items
- Employee and work assignment management
- Dashboard with totals, tables, and low-stock warnings

### Recommended Delivery Stack

- **Frontend**: Next.js with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS or the project’s existing design system
- **Data**: PostgreSQL with Prisma or an equivalent ORM
- **Validation**: Zod or equivalent schema validation
- **Auth**: NextAuth or existing auth provider if needed
- **Deployment**: Vercel, Docker, or the project’s target platform

If the project already has a stack, adapt to it instead of introducing new tools without a reason.

## When to Use

- **Starting a new feature or project**: Use the Planning phase
- **Designing system architecture**: Use the Design phase
- **Writing code and building features**: Use the Implementation phase
- **Preparing for testing**: Use the Testing phase
- **Shipping to production**: Use the Deployment phase
- **Reviewing code changes**: Use the Code Review checklist
- **Turning a product brief into a Next.js app**: Use the Next.js delivery path

## Phases Overview

| Phase | Duration | Key Activity | Decision Point |
|-------|----------|--------------|-----------------|
| **Plan** | 1-2 days | Requirements, scope, estimation | Approval to proceed |
| **Design** | 1-3 days | Architecture, API specs, data models | Technical design review |
| **Implement** | 3-7 days | Coding, unit tests, documentation | Code ready for review |
| **Test** | 2-5 days | QA, integration tests, UAT | Release candidate ready |
| **Deploy** | 1 day | Staging verification, production release | Rollback strategy defined |

---

## Next.js Delivery Path

When the goal is to finish a web product in Next.js, follow this order:

1. **Translate the brief into modules**
   - Identify domain areas such as products, production stages, employees, dashboard, and reports
   - Mark each item as MVP, should-have, or later

2. **Define the data model first**
   - List entities, relationships, and status fields
   - Decide where inventory counts, production stages, and employee assignments live

3. **Design the App Router structure**
   - Map pages, layouts, server components, client components, and shared UI
   - Decide which actions should be server actions, route handlers, or API endpoints

4. **Build the dashboard and core CRUD screens**
   - Start with the dashboard because it exposes the main business value
   - Then implement products, production tracking, and employee management

5. **Add validation, permissions, and empty states**
   - Validate all inputs
   - Protect sensitive routes if the product requires authentication
   - Handle loading, error, and empty states explicitly

6. **Verify with real workflow scenarios**
   - Product added, moved through production, marked sold, and reflected on dashboard
   - Low stock warning appears when finished goods drop below the threshold
   - Employee assignment and performance tracking update correctly

7. **Prepare release**
   - Run tests, review changes, and validate production readiness
   - Check deployment and rollback steps before shipping

---

## Phase 1: Planning & Requirements

### Purpose
Define scope, gather requirements, and plan resource allocation before development begins.

### Entry Criteria
- Feature request or project initiation documented
- Stakeholder alignment on high-level goals
- Time and resource availability confirmed

### Steps

1. **Gather and Document Requirements**
   - Clarify functional requirements (what the system must do)
   - Identify non-functional requirements (performance, security, scalability)
   - Document acceptance criteria (testable, measurable outcomes)
   - For Next.js delivery, map each requirement to a page, component, server action, or route handler
   - Use: [Requirements Template](./references/requirements-template.md)

2. **Define Scope & Constraints**
   - List in-scope and out-of-scope items
   - Identify dependencies on other systems or teams
   - Document technical and organizational constraints
   - Flag any risks or unknowns

3. **Create Project Estimate**
   - Break work into logical stories/tasks
   - Assign effort estimates (t-shirt sizing or story points)
   - Identify critical path and bottlenecks
   - Buffer for unknowns (typically +20-30%)

4. **Create Technical Specifications**
   - Write high-level architecture overview
   - Define data models and major components
   - Outline integration points
   - Identify testing strategy at a high level
   - Decide which features should be server-rendered, client-rendered, or handled by server actions in Next.js

5. **Stakeholder Sign-Off**
   - Present plan to stakeholders
   - Document approval and any conditions
   - Establish communication cadence

### Decision Point: Proceed to Design?
✅ **YES if:**
- Requirements are clear and documented
- Acceptance criteria are testable
- Estimate is reasonable and resources allocated
- Stakeholders have approved

❌ **NO if:**
- Requirements are ambiguous or conflicting
- Scope creep is evident
- Dependencies are unresolved
- Estimate is unrealistic

---

## Phase 2: Technical Design & Architecture

### Purpose
Create detailed technical specifications to guide implementation and ensure system quality.

### Entry Criteria
- Requirements documented and approved
- Team understands scope
- Technology stack identified or confirmed

### Steps

1. **Design System Architecture**
   - Sketch high-level component diagrams
   - Define interaction patterns and data flow
   - Choose design patterns (MVC, event-driven, etc.)
   - Document architectural decisions with rationale
   - Use: [Architecture Template](./references/architecture-template.md)
   - For Next.js, define the App Router structure, shared layouts, and route groups up front

2. **Specify Interfaces & APIs**
   - Define API contracts (endpoints, request/response schemas)
   - Plan database schema and migrations
   - Document external integrations
   - Include error handling and edge cases
   - Prefer server actions or route handlers when they reduce client complexity and keep data flow simple

3. **Plan Implementation Strategy**
   - Break features into development sprints or milestones
   - Identify infrastructure and tooling needs
   - Document setup and local development guide
   - Plan phased rollout if applicable

4. **Security & Performance Review**
   - Threat model the system
   - Identify authentication and authorization requirements
   - Plan caching and optimization strategies
   - Document compliance requirements

5. **Review with Team**
   - Present design to architects and senior developers
   - Gather feedback on feasibility and risks
   - Document decisions and rationale
   - Update design based on feedback

### Decision Point: Approve Design?
✅ **YES if:**
- Architecture aligns with requirements
- No critical security or performance gaps
- Implementation strategy is realistic
- Team consensus on approach

❌ **NO if:**
- Design doesn't meet non-functional requirements
- Significant unknowns remain
- Team has unresolved concerns
- Simpler alternative exists

---

## Phase 3: Implementation

### Purpose
Write code, establish quality practices, and build the system according to design specifications.

### Entry Criteria
- Design approved
- Development environment set up
- Code standards and CI/CD pipeline configured

### Steps

1. **Set Up Development Environment**
   - Configure local development tooling
   - Create feature branches and naming conventions
   - Set up code linting, formatting, and type checking
   - Document setup in README
   - Use: [Dev Setup Checklist](./references/dev-setup-checklist.md)
   - Confirm the Next.js app boots cleanly in dev, test, and build modes before feature work continues

2. **Implement Core Features**
   - Code to specification and design
   - Write unit tests alongside code (target >80% coverage)
   - Use consistent code style and patterns
   - Document complex logic and decisions
   - Commit frequently with clear messages
   - Build the dashboard first, then the product, production, and employee flows

3. **Implement Supporting Code**
   - Create utilities, helpers, and shared components
   - Add logging and monitoring instrumentation
   - Implement error handling and edge cases
   - Create or update documentation

4. **Perform Self-Review**
   - Review your own changes before requesting review
   - Verify all unit tests pass locally
   - Check code coverage on changed files
   - Verify linting and formatting compliance
   - Test edge cases manually
   - Confirm the main Next.js pages load, forms submit correctly, and data updates appear in the dashboard

5. **Prepare for Code Review**
   - Create descriptive pull request
   - Link to requirements and design docs
   - Provide context on decisions made
   - Flag any open questions or concerns
   - Use: [PR Template](./references/pr-template.md)

### Decision Point: Code Ready for Review?
✅ **YES if:**
- All unit tests pass and cover key logic
- Code follows project standards
- Documentation is updated
- No unresolved TODOs or FIXMEs
- PR has clear context and rationale

❌ **NO if:**
- Tests are missing or failing
- Code violates standards
- Complex logic is undocumented
- Significant refactoring is needed

---

## Phase 4: Code Review & Testing

### Purpose
Verify code quality, catch bugs early, and validate functionality through peer review and comprehensive testing.

### Code Review Checklist

**Reviewer Responsibilities:**
- ✓ Code matches design and requirements
- ✓ Logic is correct and handles edge cases
- ✓ Test coverage is adequate (aim for >80%)
- ✓ Performance implications considered
- ✓ Security best practices followed
- ✓ Documentation and comments are clear
- ✓ No unnecessary complexity
- ✓ Naming is clear and consistent

**Author Response:**
- Address feedback promptly
- Update code or explain rationale
- Re-request review when changes complete
- Ensure CI/CD checks pass

### Quality Assurance Testing

1. **Unit Testing** (Developer)
   - Test individual functions/methods
   - Cover happy path, edge cases, error conditions
   - Mock external dependencies
   - Target: >80% code coverage
   - Run: `npm test` or equivalent

2. **Integration Testing** (Developer/QA)
   - Test component interactions
   - Verify data flows between modules
   - Test API contracts
   - Validate database transactions

3. **System Testing** (QA)
   - Test complete feature end-to-end
   - Verify against acceptance criteria
   - Test on multiple browsers/devices if applicable
   - Verify performance under load

4. **User Acceptance Testing** (Product/Stakeholder)
   - Feature meets business requirements
   - User experience is acceptable
   - Feedback recorded for improvements

### Decision Point: Ready for Deployment?
✅ **YES if:**
- Code review approved
- All automated tests pass
- Manual QA sign-off obtained
- Performance acceptable
- No critical bugs

❌ **NO if:**
- Outstanding review comments
- Test failures present
- Performance degradation
- Critical bugs or security issues
- UAT not completed

---

## Phase 5: Deployment & Release

### Purpose
Move code safely to production with monitoring and rollback capability.

### Pre-Deployment Checklist

**Technical Readiness:**
- ✓ All tests passing on CI/CD
- ✓ Code merged to main/release branch
- ✓ Release notes prepared
- ✓ Database migrations tested
- ✓ Environment variables configured
- ✓ Secrets rotated if needed
- ✓ Monitoring and alerting configured

**Process Readiness:**
- ✓ Stakeholders notified of release time
- ✓ Support team briefed on changes
- ✓ Rollback procedure documented and tested
- ✓ Communication channels open during release
- ✓ Deployment window scheduled (low-traffic time)

### Deployment Steps

1. **Deploy to Staging**
   - Run same deployment process as production
   - Verify all systems function correctly
   - Load test with production-like data
   - Perform smoke tests
   - Validate third-party integrations
   - Confirm the production build passes for the Next.js app before promotion

2. **Prepare Rollback Plan**
   - Document rollback procedure step-by-step
   - Test rollback on staging (run backward migrations)
   - Prepare communication template if needed
   - Assign responsible person

3. **Deploy to Production**
   - Monitor health checks closely
   - Watch error logs for anomalies
   - Keep team on standby for 30+ minutes post-deployment
   - Verify critical user journeys work

4. **Post-Deployment Validation**
   - Confirm metrics and KPIs look normal
   - Monitor error rates and latency
   - Verify no data corruption occurred
   - Confirm user-facing features work as expected
   - Check for performance regressions

5. **Document & Communicate**
   - Update status in tracking system
   - Notify stakeholders of successful release
   - Gather any user feedback
   - Document lessons learned

### Rollback Decision

**Execute Rollback if:**
- Critical functionality broken
- Data corruption detected
- Performance severely degraded
- Security vulnerability exposed
- Unacceptable user impact

**Steps:**
1. Trigger rollback procedure
2. Verify system stability post-rollback
3. Notify all stakeholders
4. Begin incident post-mortem
5. Plan fix for next release

### Decision Point: Release Successful?
✅ **YES if:**
- No critical issues detected post-deployment
- System stable for 24+ hours
- User feedback positive or neutral
- No rollback needed

❌ **NO (Rollback) if:**
- Critical issues detected
- Data integrity compromised
- Severe performance degradation
- Core functionality broken

---

## Phase 6: Monitoring & Feedback Loop

### Purpose
Ensure system health and capture insights for future improvements.

### Steps

1. **Monitor System Health** (Ongoing)
   - Track error rates and latency
   - Monitor resource utilization
   - Set up alerts for anomalies
   - Maintain dashboards

2. **Collect User Feedback**
   - Gather usage metrics
   - Track user-reported issues
   - Monitor support tickets
   - Conduct surveys if applicable

3. **Document Lessons Learned**
   - What went well in this cycle?
   - What could be improved?
   - Any technical debt to address?
   - Update processes for next cycle

---

## Quick Reference: Common Scenarios

### Adding a New Feature
1. **Plan**: Define requirements and estimate
2. **Design**: Architecture and API spec review
3. **Implement**: Code, unit tests, documentation
4. **Test**: Code review, QA, UAT
5. **Deploy**: Staging verification, production release

### Fixing a Critical Bug
1. **Plan** (abbreviated): Understand impact and severity
2. **Design** (brief): Root cause analysis and fix approach
3. **Implement**: Code fix with regression tests
4. **Test**: Verify fix, run regression tests
5. **Deploy**: Expedited release process with close monitoring

### Maintenance Release
1. **Plan**: Collect bug fixes and improvements
2. **Design**: Review scope of changes
3. **Implement**: Apply fixes and enhancements
4. **Test**: Full regression testing
5. **Deploy**: Standard deployment with notes on changes

### Finishing the Next.js Warehouse Product
1. **Plan**: Convert the PDR into a prioritized backlog
2. **Design**: Define the data model, App Router structure, and dashboard flow
3. **Implement**: Build screens, CRUD actions, and status transitions
4. **Test**: Validate inventory counts, production stages, and employee workflows
5. **Deploy**: Ship with monitoring, rollback, and release notes

---

## Related Documents

- [Requirements Template](./references/requirements-template.md)
- [Architecture Template](./references/architecture-template.md)
- [Dev Setup Checklist](./references/dev-setup-checklist.md)
- [PR Template](./references/pr-template.md)
- [Code Review Checklist](./references/code-review-checklist.md)
- [Deployment Checklist](./references/deployment-checklist.md)
