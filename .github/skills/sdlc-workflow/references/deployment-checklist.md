# Deployment Checklist

## Pre-Deployment Verification

### Code & Build
- [ ] All tests passing on CI/CD
- [ ] Code merged to release branch (main/production)
- [ ] Build artifacts generated successfully
- [ ] No critical linting or security warnings
- [ ] Version number updated if applicable

### Documentation & Communication
- [ ] Release notes prepared
- [ ] Changelog updated
- [ ] Known issues documented
- [ ] Stakeholders notified of deployment time
- [ ] Support team briefed on changes
- [ ] Rollback procedure documented and tested
- [ ] Communication plan in place

### Infrastructure Readiness
- [ ] Environment configuration verified
- [ ] Environment variables set correctly
- [ ] Secrets rotated if needed
- [ ] Database migrations tested in staging
- [ ] Monitoring and alerting configured
- [ ] Log aggregation operational
- [ ] CDN cache invalidation planned

### Data & Dependencies
- [ ] Backward compatibility verified
- [ ] Database migrations are reversible
- [ ] Third-party API endpoints verified
- [ ] External service dependencies checked
- [ ] Data backup completed

## Staging Deployment

- [ ] Deploy to staging environment
- [ ] Verify deployment successful
- [ ] Run smoke tests
- [ ] Load testing completed
- [ ] Performance baseline acceptable
- [ ] UI/UX spot-check (if applicable)
- [ ] API contract verification
- [ ] Integration tests pass
- [ ] User acceptance testing completed
- [ ] Support team validates changes

## Go/No-Go Decision

**Decision:** [ ] GO  [ ] NO-GO

**Reason:** ___________________________________________

**Participants:**
- Product Owner: _______________
- Tech Lead: _______________
- Ops Lead: _______________
- QA Lead: _______________

## Production Deployment

### Pre-Deployment Prep
- [ ] Team assembled and on standby
- [ ] Runbooks accessible
- [ ] Rollback procedure tested
- [ ] Communication channels open
- [ ] Deployment window scheduled (low traffic)

### Deployment Execution
- [ ] Deploy to production
- [ ] Verify health checks passing
- [ ] Monitor error rates (watch for increases)
- [ ] Monitor response times (watch for degradation)
- [ ] Check system logs for errors
- [ ] Verify critical user journeys work

### Post-Deployment Validation
- [ ] All critical paths tested
- [ ] No data corruption
- [ ] Performance metrics normal
- [ ] Error rates normal
- [ ] User-facing features working
- [ ] No security incidents
- [ ] Database state consistent

### Go Live
- [ ] Team confirms all-clear
- [ ] Notify stakeholders of successful deployment
- [ ] Monitor continuously for 30+ minutes
- [ ] Gather initial user feedback

## Rollback Procedure

**Execute Rollback If:**
- Critical functionality broken
- Data corruption detected
- Severe performance degradation (>50% increase in latency)
- Security vulnerability exposed
- Unacceptable user impact

**Rollback Steps:**
1. [ ] Declare incident
2. [ ] Stop deployment/revert traffic
3. [ ] Run rollback procedure
4. [ ] Verify system stable
5. [ ] Notify stakeholders
6. [ ] Schedule post-mortem

## Post-Deployment

### Monitoring (24-48 hours)
- [ ] Error rates stable
- [ ] Performance metrics normal
- [ ] No data corruption issues
- [ ] No security incidents
- [ ] User feedback positive or neutral
- [ ] All alerting working correctly

### Documentation
- [ ] Update deployment notes
- [ ] Document any issues encountered
- [ ] Record actual vs estimated metrics
- [ ] Note any manual interventions required

### Team Communication
- [ ] Notify stakeholders of successful release
- [ ] Release notes published to users
- [ ] Support team updated with Q&A
- [ ] Schedule retrospective/lessons learned

## Sign-Off

Deployed By: ___________________  
Date/Time: ___________________  

Verified By: ___________________  
Date/Time: ___________________  

Stakeholder Approval: ___________________  
Date/Time: ___________________  
