# Scalability Note — TaskFlow API

## Current Architecture

TaskFlow is designed from the ground up to scale. The stateless JWT approach means any number of API server instances can run behind a load balancer — no shared session state required.

---

## Scaling Strategies

### 1. Horizontal Scaling (Load Balancing)
```
         Internet
            │
     [Load Balancer]       ← nginx / AWS ALB / GCP Load Balancer
      /     │     \
  [API 1] [API 2] [API 3]  ← Stateless Node.js instances
            │
       [MongoDB Replica Set]
```
Since JWT tokens are verified against a secret (not a session store), any instance can validate any token. Scale to N instances with zero changes.

### 2. Database Scaling
- **Replica Sets** — MongoDB replica set for read scaling and high availability
- **Sharding** — Shard on `owner` field to distribute task data across shards as users grow
- **Indexes** — Pre-built compound indexes on `(owner, status)` and `(owner, createdAt)` for O(log n) task queries

### 3. Caching Layer (Redis)
```javascript
// Add Redis for:
// - GET /tasks  →  cache per user, TTL 30s
// - GET /auth/me → cache profile, TTL 60s
// - Rate limit counters (consistent across instances)
// - Refresh token revocation list
```
Estimated cache hit rate: ~70% for read-heavy task fetches.

### 4. Microservices Decomposition
Current modular structure maps 1:1 to microservices:

| Current Module   | Future Microservice        | Protocol  |
|-----------------|----------------------------|-----------|
| authController  | Auth Service (port 5001)   | REST/gRPC |
| taskController  | Task Service (port 5002)   | REST/gRPC |
| adminController | Analytics Service (5003)   | REST      |

An API Gateway (Kong / AWS API Gateway) routes requests to the correct service.

### 5. Message Queue (Async Tasks)
For notifications, emails, or bulk operations — add a queue:
```
API → [Redis Queue / RabbitMQ / SQS] → Worker Processes
```
Example: "send email on task due" runs in a background worker, not in the request lifecycle.

### 6. Container Orchestration (Kubernetes)
```yaml
# HorizontalPodAutoscaler
spec:
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          averageUtilization: 70
```
Auto-scales API pods based on CPU/request load.

---

## Deployment Options

| Option             | Use Case              | Estimated Cost  |
|--------------------|-----------------------|-----------------|
| Docker Compose     | Development / small   | $5–20/mo (VPS)  |
| AWS ECS + Fargate  | Production, managed   | $30–100/mo      |
| Kubernetes (EKS)   | High traffic, complex | $100+/mo        |
| Serverless (Lambda)| Bursty/low traffic    | Pay per request |

---

## Performance Targets

| Metric             | Current (1 node)  | Scaled (10 nodes)  |
|--------------------|-------------------|--------------------|
| Req/sec            | ~500              | ~5,000+            |
| P99 Latency        | <100ms            | <50ms (w/ cache)   |
| DB queries/req     | 1–2               | 0 (cache hit)      |
| Uptime             | 99.5%             | 99.99% (w/ HA)     |

---

## Security at Scale

- Rotate JWT secrets without downtime via versioned secrets
- Centralize logging to ELK Stack or Datadog
- Use AWS Secrets Manager / Vault for environment variables in production
- Enable WAF (Web Application Firewall) at the load balancer level
