# Code Review Checklist

## Purpose of Review
Code reviews catch bugs, improve code quality, share knowledge, and maintain standards.

## Before Starting Review
- [ ] Understand the context: read the PR description and linked issues
- [ ] Check CI/CD status: ensure tests pass and linting passes
- [ ] Verify author self-review completed

## Functional Correctness
- [ ] Code implements the required functionality
- [ ] Logic handles happy path correctly
- [ ] Edge cases are handled (empty input, null, boundaries)
- [ ] Error handling is appropriate
- [ ] No obvious bugs or logical errors

## Code Quality & Style
- [ ] Code follows project conventions and style
- [ ] Naming is clear and consistent (variables, functions, classes)
- [ ] No dead code, commented-out code, or debug logging left
- [ ] Complexity is reasonable (functions not too long, not too nested)
- [ ] DRY principle applied (no unnecessary duplication)
- [ ] Code is readable without excessive comments

## Testing
- [ ] Tests are present and comprehensive
- [ ] Tests cover happy path, edge cases, and error conditions
- [ ] Test coverage is adequate (>80% for changed files)
- [ ] Tests are meaningful (not just checking code exists)
- [ ] No flaky or skipped tests
- [ ] Tests pass locally

## Documentation & Comments
- [ ] Complex logic has explanatory comments
- [ ] Public functions/APIs have documentation
- [ ] README updated if needed
- [ ] Architecture decisions documented if relevant
- [ ] Type hints/annotations present where applicable

## Performance & Security
- [ ] No obvious performance regressions
- [ ] Caching/optimization considered where needed
- [ ] Security best practices followed
- [ ] No credentials or secrets committed
- [ ] Input validation present
- [ ] SQL injection vulnerabilities absent
- [ ] No unsafe external API calls

## Best Practices
- [ ] Follows SOLID principles
- [ ] Appropriate design patterns used
- [ ] Dependencies are necessary
- [ ] Error handling is explicit
- [ ] No premature optimization

## Integration & Impact
- [ ] Changes don't break existing functionality
- [ ] API contracts maintained or versioned
- [ ] Database migrations backward compatible
- [ ] Configuration changes documented
- [ ] Third-party dependencies reviewed

## Concerns & Questions
- [ ] Any unclear code sections?
- [ ] Any potential issues raised?
- [ ] Any architectural concerns?
- [ ] Are there better alternatives?

## Review Decision

- [ ] **Approve** - Code is ready to merge
- [ ] **Request Changes** - Issues found that must be addressed
- [ ] **Comment** - Minor suggestions or questions (doesn't block merge)

## Review Summary
Provide constructive feedback. Be specific about what was good and what needs improvement.

### Positive Feedback
- [What was done well]

### Suggestions for Improvement
- [Specific suggestion with rationale]

### Questions
- [Question for author]

## Sign-Off
Reviewer: ___________________  
Date: ___________________  
