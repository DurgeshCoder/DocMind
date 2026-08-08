# 🚀 Setup, Configuration & Deployment Guide

This guide details how to configure, run, test, and deploy the **Ask Your Documents** backend in development and production environments.

---

## 1. Prerequisites

Ensure you have the following installed on your machine:
- **Java 21 or newer** (`java -version`)
- **Docker & Docker Compose** (`docker compose version`)
- **OpenAI API Key** (from [platform.openai.com](https://platform.openai.com/api-keys))

---

## 2. Environment Variables Reference

| Variable | Description | Default Value | Example / Recommended |
|---|---|---|---|
| `OPENAI_API_KEY` | OpenAI secret API key | `demo-key` | `sk-proj-abc123...` (Required) |
| `OPENAI_CHAT_MODEL` | OpenAI Chat model name | `gpt-4o-mini` | `gpt-4o-mini` or `gpt-4o` |
| `OPENAI_EMBEDDING_MODEL` | OpenAI Embedding model name | `text-embedding-3-small` | `text-embedding-3-small` (1536 dims) |
| `DB_HOST` | PostgreSQL Host | `localhost` | `localhost` or `postgres` (in Docker) |
| `DB_PORT` | PostgreSQL Port | `5432` | `5432` |
| `DB_NAME` | Database Name | `ask_your_docs_db` | `ask_your_docs_db` |
| `DB_USER` | PostgreSQL Username | `postgres` | `postgres` |
| `DB_PASSWORD` | PostgreSQL Password | `password` | `password` (Change in prod!) |

---

## 3. Step-by-Step Local Setup

### Step 1: Start PostgreSQL with pgvector Container
Run the included `docker-compose.yml` to launch PostgreSQL 16 with the `pgvector` extension pre-enabled:
```bash
docker compose up -d
```

Verify that the database container is healthy:
```bash
docker compose ps
```

### Step 2: Set Environment Variables
Export your OpenAI API key in your terminal session:
```bash
export OPENAI_API_KEY="sk-your-openai-api-key-here"
```

### Step 3: Run the Spring Boot Application
```bash
./mvnw clean spring-boot:run
```

Once started, the backend is available at **`http://localhost:8080`**.

### Step 4: Verify with Swagger UI
Open your browser and navigate to:
👉 **`http://localhost:8080/swagger-ui.html`**

---

## 4. Production Deployment Best Practices

### 4.1 Production Dockerfile
For production environments, containerize the Spring Boot application using a multi-stage Docker build:

```dockerfile
# Stage 1: Build JAR
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY . .
RUN ./mvnw clean package -DskipTests

# Stage 2: Minimal JRE Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 4.2 HNSW Index Tuning for High Vector Volumes
For databases with over 100,000+ vector chunks:
- Adjust `m` (maximum connections per element) and `ef_construction` (size of dynamic candidate list):
  ```sql
  CREATE INDEX ON vector_store USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);
  ```
- Increase PostgreSQL `maintenance_work_mem` for faster index builds:
  ```sql
  SET maintenance_work_mem = '512MB';
  ```

### 4.3 OpenAI Rate Limits & Resilience
- For high-concurrency production deployments, consider configuring client retries and timeouts for OpenAI HTTP requests.

---

## 5. Troubleshooting Guide

### Issue: `ERROR: type "vector" does not exist`
**Cause**: The PostgreSQL database does not have the `pgvector` extension installed/enabled.  
**Fix**:
Connect to your database and execute:
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

### Issue: `401 Unauthorized` from OpenAI API
**Cause**: `OPENAI_API_KEY` is not set or is invalid.  
**Fix**: Ensure `export OPENAI_API_KEY="sk-..."` was run in the same terminal session before launching `./mvnw spring-boot:run`.

### Issue: `413 Payload Too Large` during document upload
**Cause**: The uploaded file exceeds the 25MB limit.  
**Fix**: Increase `spring.servlet.multipart.max-file-size` in `src/main/resources/application.yaml`.
