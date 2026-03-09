# BaristaLink

A gig-economy mobile app connecting **freelance baristas** with **coffee shops** that need shift coverage.

Baristas browse a live map of coffee shops, view open shifts, and apply. Shop managers post shifts, review applications, and rate baristas after each shift.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo) |
| Backend | Python FastAPI on AWS ECS Fargate |
| Database | PostgreSQL 15 on AWS RDS |
| Auth | AWS Cognito |
| Infra | Terraform (AWS eu-north-1 Stockholm) |
| Photos | AWS S3 + CloudFront CDN |

---

## Project Structure

```
├── App.jsx                         # React Native entry point
├── WelcomeScreen.jsx               # Landing screen
├── MapScreen.jsx                   # Map with coffee shop pins
├── schema.sql                      # PostgreSQL schema
│
├── src/
│   ├── config/aws.js               # Cognito, API, CDN endpoints
│   ├── context/AuthContext.jsx     # Cognito auth (register/login/logout)
│   ├── services/api.js             # Axios client with auto JWT injection
│   ├── navigation/index.jsx        # Auth vs app routing
│   ├── utils/theme.js              # Colors, fonts, spacing
│   ├── components/common/          # Shared UI (Badge)
│   └── screens/
│       ├── auth/                   # Login, Register, ConfirmEmail
│       └── barista/                # ShiftDetail + apply
│
├── backend/                        # FastAPI backend
│   ├── app/
│   │   ├── main.py                 # FastAPI app + routers
│   │   ├── config.py               # Settings (reads from AWS env/Secrets Manager)
│   │   ├── database.py             # Async SQLAlchemy engine
│   │   ├── auth.py                 # Cognito JWT verification middleware
│   │   ├── models.py               # SQLAlchemy ORM models
│   │   ├── schemas.py              # Pydantic request/response models
│   │   └── routers/
│   │       ├── shops.py            # GET/POST/PATCH coffee shops
│   │       ├── shifts.py           # Shift CRUD + cancel/complete
│   │       ├── applications.py     # Apply, view, accept/reject
│   │       ├── baristas.py         # Barista profile
│   │       └── ratings.py          # Post-shift ratings
│   ├── Dockerfile
│   ├── docker-compose.json         # Local dev (Postgres + API)
│   ├── requirements.txt
│   └── .env.example                # Template — never commit .env
│
└── terraform/                      # AWS infrastructure as code
    ├── main.tf                     # Root module
    ├── variables.tf
    ├── outputs.tf
    ├── terraform.tfvars.example    # Template — never commit terraform.tfvars
    └── modules/
        ├── vpc/                    # VPC, subnets, NAT gateway
        ├── cognito/                # User Pool + app client
        ├── rds/                    # PostgreSQL + Secrets Manager
        ├── ecr/                    # Docker image registry
        ├── alb/                    # HTTPS load balancer
        ├── ecs/                    # Fargate cluster + auto-scaling
        └── s3/                     # Photo bucket + CloudFront CDN
```

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/health` | — | Health check |
| `GET` | `/shops` | Any | List shops (`?lat=&lng=&radius=`) |
| `POST` | `/shops` | Manager | Create a shop |
| `PATCH` | `/shops/{id}` | Manager | Update shop |
| `GET` | `/shifts/shop/{id}` | Any | List shifts for a shop |
| `POST` | `/shifts` | Manager | Create a shift |
| `PATCH` | `/shifts/{id}/cancel` | Manager | Cancel a shift |
| `PATCH` | `/shifts/{id}/complete` | Manager | Mark shift completed |
| `POST` | `/applications/shift/{id}` | Barista | Apply to a shift |
| `GET` | `/applications/my` | Barista | My applications |
| `GET` | `/applications/shift/{id}` | Manager | Applications for a shift |
| `PATCH` | `/applications/{id}/status` | Manager | Accept or reject |
| `GET` | `/baristas/me` | Barista | My profile |
| `PATCH` | `/baristas/me` | Barista | Update profile |
| `GET` | `/baristas/{id}` | Any | View a barista |
| `POST` | `/ratings/shift/{id}/barista/{id}` | Manager | Rate a barista |

---

## Database Schema

8 tables: `users`, `barista_profiles`, `barista_availability`, `coffee_shops`, `shifts`, `applications`, `ratings`, `notifications`

Auto-updating triggers for `avg_rating` and `updated_at`.

---

## AWS Architecture

```
Mobile App (Expo)
    │
    ├── Cognito  ← register / login / JWT
    │
    └── api.shiftsnest.com
            │
           ALB (HTTPS)
            │
        ECS Fargate  ←── ECR (Docker image)
        (FastAPI)
            │
           RDS PostgreSQL    Secrets Manager
           (private subnet)  (DB credentials)
            │
           S3 + CloudFront (photo CDN)
```

---

## Getting Started

### Prerequisites
- [Terraform](https://developer.hashicorp.com/terraform/install) >= 1.5
- [AWS CLI](https://aws.amazon.com/cli/) configured
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### 1. Deploy infrastructure

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars — add your ACM certificate ARN
terraform init
terraform apply
```

### 2. Build & push Docker image

```bash
aws ecr get-login-password --region eu-north-1 | \
  docker login --username AWS --password-stdin \
  <account_id>.dkr.ecr.eu-north-1.amazonaws.com

docker build --platform linux/amd64 -t baristalink-backend ./backend
docker save baristalink-backend:latest -o /tmp/bl.tar
crane push /tmp/bl.tar <ecr_url>:latest

aws ecs update-service \
  --cluster baristalink-prod \
  --service baristalink-prod-api \
  --force-new-deployment \
  --region eu-north-1
```

### 3. Run backend locally

```bash
cd backend
cp .env.example .env
# Fill in COGNITO_USER_POOL_ID and COGNITO_CLIENT_ID from Terraform outputs
docker compose -f docker-compose.json up
# API docs: http://localhost:8000/docs
```

### 4. Run mobile app

```bash
npm install
npx expo start
```

---

## Security Notes

- All secrets are stored in **AWS Secrets Manager** — never in code or environment files
- `terraform.tfvars` and `.env` files are gitignored
- RDS is in a **private subnet** with no public access
- ECS tasks communicate with RDS via security group rules only
- Cognito JWTs are verified on every API request

---

## License
MIT
