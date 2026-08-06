# Deployment Guide

IntelliResolve AI can be deployed in various environments depending on your infrastructure needs.

## Local Development

For local development, we recommend using Docker Compose:

```bash
# Clone repository
git clone <repo-url>
cd IntelliResolve

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Start services
docker compose up --build

# Access:
#   Frontend: http://localhost:3000
#   Backend API: http://localhost:8000
#   API Docs: http://localhost:8000/api/docs
```

## Production Deployments

### AWS (Amazon Web Services)

#### Option 1: ECS (Elastic Container Service) with Fargate

1. Create ECR repositories:
   ```bash
   aws ecr create-repository --repository-name intelliresolve-backend
   aws ecr create-repository --repository-name intelliresolve-frontend
   ```

2. Build and push images:
   ```bash
   # Backend
   docker build -t <account-id>.dkr.ecr.<region>.amazonaws.com/intelliresolve-backend:latest -f Dockerfile.backend .
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/intelliresolve-backend:latest

   # Frontend
   docker build -t <account-id>.dkr.ecr.<region>.amazonaws.com/intelliresolve-frontend:latest -f Dockerfile.frontend .
   docker push <account-id>.dkr.ecr.<region>.amazonaws.com/intelliresolve-frontend:latest
   ```

3. Create ECS cluster and task definitions
4. Configure Application Load Balancer
5. Set up RDS for MySQL
6. Configure ElastiCache for Redis (optional)

#### Option 2: EKS (Elastic Kubernetes Service)

1. Create EKS cluster
2. Set up AWS Load Balancer Controller
3. Deploy using Helm charts:
   ```bash
   helm repo add intelliresolve ./charts
   helm install intelliresolve intelliresolve/intelliresolve
   ```

### Azure

#### Azure Container Apps

1. Create Container Apps Environment
2. Build and push images to Azure Container Registry
3. Deploy Container Apps for backend and frontend
4. Set up Azure Database for MySQL
5. Configure Azure Cache for Redis
6. Set up Application Gateway for ingress

#### Azure Kubernetes Service (AKS)

Similar to EKS deployment using Helm charts.

### Google Cloud Platform

#### Cloud Run (for frontend) + Cloud Run for Anthos (for backend)

1. Build and push images to Container Registry
2. Deploy backend to Cloud Run for Anthos (for VPC access)
3. Deploy frontend to Cloud Run
4. Set up Cloud SQL for MySQL
5. Configure Memorystore for Redis
6. Set up Cloud Load Balancing

#### GKE (Google Kubernetes Engine)

1. Create GKE cluster
2. Deploy using Helm charts
3. Configure Cloud SQL Proxy for MySQL access
4. Set up Memorystore for Redis

### On-Premises Deployment

#### Docker Compose (Single Node)

```bash
# For production, use a production-ready docker-compose file
docker compose -f docker-compose.prod.yml up -d
```

#### Kubernetes (Multi-Node)

1. Set up Kubernetes cluster (kubeadm, kops, Rancher, etc.)
2. Deploy using Helm charts:
   ```bash
   helm repo add intelliresolve ./charts
   helm install intelliresolve intelliresolve/intelliresolve
   ```

## Configuration for Production

### Environment Variables
Critical production settings in `.env`:

```dotenv
# Security - CHANGE THESE IN PRODUCTION
SECRET_KEY=your_strong_random_secret_key_here_min_32_chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_MINUTES=1440

# Database - Use managed database service
DATABASE_URL=mysql+pymysql://prod_user:strong_password@db-host:3306/intelliresolve

# Redis (for caching and rate limiting)
REDIS_URL=redis://:redis_password@redis-host:6379/0

# Email (for notifications)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key

# Storage for uploads (OCR, audio files)
# Can be local, S3, Azure Blob, or Google Cloud Storage
UPLOAD_STORAGE_TYPE=s3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
S3_BUCKET=intelliresolve-uploads
S3_REGION=us-east-1

# MLflow tracking server (optional, for centralized tracking)
MLFLOW_TRACKING_URI=http://mlflow-server:5000

# Feature flags
ENABLE_OCR=true
ENABLE_SPEECH_TO_TEXT=true
ENABLE_EMAIL_NOTIFICATIONS=true
```

### Scaling Considerations

#### Horizontal Scaling
- Backend API is stateless - can run multiple instances behind load balancer
- Use sticky sessions or Redis for session sharing if needed
- ChromaDB can be deployed in distributed mode for large vector datasets

#### Database
- Use managed database services (AWS RDS, Azure Database for MySQL, Google Cloud SQL)
- Configure read replicas for read-heavy workloads
- Set up automated backups and point-in-time recovery

#### Caching
- Deploy Redis in cluster mode for high availability
- Configure appropriate memory policies and persistence

#### Storage
- Use object storage (S3, Azure Blob, GCS) for uploaded files
- Configure CDN for static assets if serving directly

#### Monitoring
- Enable Prometheus metrics endpoint (`/metrics`)
- Configure health checks (`/health`)
- Set up log aggregation (ELK stack, Fluentd, etc.)
- Configure alerting for critical metrics

## Docker Images

### Building for Production

```bash
# Backend - multi-stage build for smaller image
docker build -t intelliresolve-backend:prod -f Dockerfile.backend .

# Frontend - multi-stage with nginx
docker build -t intelliresolve-frontend:prod -f Dockerfile.frontend .
```

### Image Optimization
- Use distroless or alpine-based images for smaller footprint
- Multi-stage builds to exclude build-time dependencies
- Regular security scanning of images

## Backup and Disaster Recovery

### Database
- Automated daily snapshots
- Point-in-time recovery enabled
- Cross-region replication for disaster recovery

### Application Data
- ChromaDB persistence volume backed up regularly
- MLflow tracking data backed up
- Uploaded files in object storage with versioning enabled

### Configuration
- Infrastructure as Code (Terraform/CloudFormation)
- Version controlled environment templates
- Secret management using AWS Secrets Manager, Azure Key Vault, or HashiCorp Vault

## Health Checks and Monitoring

### Liveness Probe
```yaml
# Kubernetes example
livenessProbe:
  httpGet:
    path: /api/v1/health
    port: 8000
  initialDelaySeconds: 30
  periodSeconds: 10
```

### Readiness Probe
```yaml
readinessProbe:
  httpGet:
    path: /api/v1/health
    port: 8000
  initialDelaySeconds: 5
  periodSeconds: 5
```

## Security Considerations

### Network Security
- Deploy in private subnets
- Use security groups/firewalls to restrict access
- Enable encryption in transit (TLS) for all service communication
- Use service mesh (Istio, Linkerd) for advanced traffic control

### Application Security
- Regular dependency scanning (Safety, Dependabot)
- OWASP Top 10 compliance
- Input validation and sanitization
- Rate limiting and DDoS protection
- JWT token rotation and refresh

### Data Protection
- Encryption at rest for database and storage
- PII detection and masking capabilities
- GDPR/CCPA compliance features
- Audit logging for data access

## Troubleshooting

### Common Issues

1. **Database Connection Failures**
   - Check network connectivity
   - Verify credentials in `.env`
   - Ensure database is accepting connections

2. **ML Model Loading Issues**
   - Verify model files exist in specified paths
   - Check available GPU/CPU memory
   - Ensure compatible PyTorch/Transformers versions

3. **Performance Degradation**
   - Monitor database query performance
   - Check ChromaDB memory usage
   - Review application logs for errors
   - Consider horizontal scaling

### Logs
- Backend logs: `docker compose logs backend`
- Frontend logs: `docker compose logs frontend`
- Access logs available via nginx or cloud provider

## Version Updates and Rollbacks

### Blue/Green Deployment
1. Deploy new version to separate environment
2. Test thoroughly
3. Switch traffic using load balancer
4. Keep old version available for quick rollback

### Database Migrations
- Always backup before migrations
- Test migrations in staging environment
- Use Alembic's transactional migrations for safety

## Cost Optimization

### Right-Sizing
- Start with smaller instance sizes
- Use auto-scaling groups based on CPU/memory usage
- Consider spot instances for fault-tolerant workloads

### Storage Optimization
- Implement lifecycle policies for uploaded files
- Compress and archive old data
- Use appropriate storage tiers (hot/warm/cold)

### Compute Optimization
- Use ARM-based instances where compatible (Graviton)
- Optimize container resource requests/limits
- Consider serverless options for variable workloads

---