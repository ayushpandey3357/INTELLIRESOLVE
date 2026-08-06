# IntelliResolve AI


Enterprise Customer Complaint Intelligence Platform


## Overview


IntelliResolve AI is a comprehensive enterprise-grade platform for intelligent customer complaint management and analysis. The system leverages advanced NLP models, including BERT and DistilBERT for classification, sentiment analysis, and entity extraction. It provides real-time complaint processing, similarity search, and actionable insights through a modern web interface.


## Key Features


### Core AI Capabilities
- **Multi-class Complaint Classification**: Categorize complaints using DistilBERT
- **Sentiment Analysis**: Detect positive/neutral/negative sentiment
- **Urgency Prediction**: Automatically prioritize complaints based on severity
- **AI-Generated Summaries**: Generate concise complaint summaries
- **Resolution Recommendations**: Suggest appropriate actions
- **Customer Reply Generation**: Draft personalized responses


### Advanced Search & Retrieval
- **Semantic Search**: Find similar complaints using embeddings
- **Knowledge Base Search**: Query structured complaint knowledge
- **Similar Complaint Retrieval**: Connect users with similar issues

### Enterprise Features
- **Authentication & RBAC**: JWT-based security with role management
- **Admin Dashboard**: Complete system administration
- **Analytics**: Comprehensive complaint analytics and reporting
- **Batch Processing**: CSV upload for bulk analysis
- **OCR Integration**: Extract text from complaint images
- **Speech-to-Text**: Convert audio complaints to text

### DevOps & Production
- **Docker Support**: Containerized deployment
- **CI/CD**: GitHub Actions for automated testing and deployment
- **MLflow Integration**: Model versioning and experiment tracking
- **Observability**: Logging and monitoring

## Technical Architecture

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.11
- **Database**: MySQL with SQLAlchemy 2.0
- **AI/ML**: Transformers, Sentence Transformers, Scikit-learn, SHAP
- **Vector Database**: ChromaDB
- **Authentication**: JWT with refresh tokens
- **Logging**: Structured logging with Uvicorn

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query + Context API
- **Routing**: React Router v6
- **Forms**: React Hook Form
- **Charts**: Recharts
- **Icons**: Heroicons

## Getting Started

### Prerequisites
```bash
# Docker and Docker Compose
# Git
# (Optional) Make
```

### Quick Start with Docker

```bash
# Clone repository
git clone <repo-url>
cd IntelliResolve

# Copy environment file
cp .env.example .env

# Edit configuration
# Configure database, API keys, and other settings

# Build and start all services
docker compose up --build -d

# Access the application
# - Frontend: http://localhost:3000
# - API Documentation: http://localhost:8000/api/docs
```

### Local Development

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env file as needed

# Run database migrations
alembic upgrade head

# Start the FastAPI server
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend Setup
```bash
cd frontend
npm install

# Create environment for API URL
# Create .env file with VITE_API_URL=http://localhost:8000/api/v1

# Start development server
npm run dev
```

## API Documentation

The FastAPI backend provides comprehensive API documentation:

- **Swagger UI**: `http://localhost:8000/api/docs`
- **ReDoc**: `http://localhost:8000/api/redoc`

Key endpoints include:
- `/api/v1/auth/` - Authentication
- `/api/v1/complaints/` - Complaint management
- `/api/v1/predictions/` - AI predictions
- `/api/v1/search/` - Search functionality
- `/api/v1/admin/` - Admin functions

## Database Migrations

We use Alembic for database schema management:

```bash
# Create new migration
alembic revision --autogenerate -m "migration description"

# Apply migrations
alembic upgrade head
```

## Model Training and Experimentation

### Training Scripts
The `ai_training/` directory contains scripts for:
- Model training with hyperparameter optimization
- MLflow integration for experiment tracking
- Data preprocessing and augmentation

### MLflow
All model training is tracked with MLflow for version control and reproducibility.

### Optuna
Hyperparameter optimization is performed using Optuna to find optimal model configurations.

## Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Deployment

### Docker Deployment
```bash
docker compose up -d
```

### Cloud Deployment
See `docs/DEPLOYMENT.md` for detailed instructions on deploying to:
- AWS (ECS/EKS)
- Azure (Container Apps/AKS)
- Google Cloud (Cloud Run/GKE)

### Kubernetes
Helm charts are available in the `kubernetes/` directory for cluster deployment.

## Monitoring and Observability

### Health Checks
```bash
curl http://localhost:8000/api/v1/health
```

### Metrics
Prometheus metrics endpoint available at `/metrics`

### Logging
Structured logging is implemented throughout the application for better monitoring and debugging.

## Environment Configuration

See `.env.example` for all required and optional environment variables.

Key configuration options:

| Variable | Description | Default |
|## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```-|## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```-|## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```|
| `DATABASE_URL` | Database connection string | MySQL | |
| `SECRET_KEY` | JWT signing key | `your_secret_key` |
| `MODEL_NAME` | Default ML model | `distilbert-base-uncased` |
| `CHROMA_DB_PATH` | Vector database path | `/app/chroma_db` |
| `MLFLOW_TRACKING_DIR` | MLflow tracking directory | `/app/mlruns` |

## Contributing

### Code Standards
- Python: Black, Ruff, MyPy
- JavaScript/TypeScript: Prettier, ESLint

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests locally
5. Create a pull request

### Code Reviews
All pull requests require at least one approval from a maintainer.

## License

This project is licensed under the MIT License - see the `LICENSE` file for details.

## Contact

For questions or support, please contact:
- Email: [support@intelliresolve.ai](mailto:support@intelliresolve.ai)
- GitHub Issues: [https://github.com/yourusername/intelliresolve/issues](https://github.com/yourusername/intelliresolve/issues)

## Acknowledgements

We gratefully acknowledge:
- Hugging Face for Transformers and tokenizers
- ChromaDB team for the vector database solution
- MLflow team for experiment tracking
- All open-source contributors who made this possible

## Project Structure

```
IntelliResolve/
├── backend/                  # FastAPI backend
│   ├── src/
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── complaints.py
│   │   │       ├── predictions.py
│   │   │       ├── search.py
│   │   │       └── admin.py
│   │   ├── config/
│   │   │   └── settings.py
│   │   ├── core/
│   │   │   ├── exceptions.py
│   │   │   └── logger.py
│   │   ├── database/
│   │   │   ├── migrations/
│   │   │   ├── models.py
│   │   │   └── session.py
│   │   ├── middleware/
│   │   │   └── auth.py
│   │   ├── repositories/
│   │   │   └── base.py
│   │   ├── schemas/
│   │   │   ├── complaint_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── user_schema.py
│   │   ├── services/
│   │   │   ├── user_service.py
│   │   │   ├── complaint_service.py
│   │   │   ├── prediction_service.py
│   │   │   ├── search_service.py
│   │   │   └── knowledge_service.py
│   │   ├── ai_models/
│   │   │   ├── classifier.py
│   │   │   └── pipeline.py
│   │   └── main.py
│   └── tests/
├── frontend/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── ai_training/              # ML training pipeline
│   ├── train.py
│   └── hyperopt.py
├── docker/
├── docs/
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
├── scripts/
├── tests/
├── .github/
├── .gitignore
├── .env.example
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
├── pyproject.toml
├── README.md
└── LICENSE
```#   I N T E L L I R E S O L V E 
 
 
