.PHONY: help install-frontend dev-frontend test-frontend build-frontend test-backend migrate security-audit test all docker-up docker-down

help:
	@echo "Odak Merdiveni — Developer Commands"
	@echo "  make dev-frontend     Start Vite dev server (http://localhost:5173)"
	@echo "  make test             Run security gate, backend pytest, and frontend Vitest"
	@echo "  make security-audit   Run CSP, DOM-XSS & Zero-CDN verification gate"
	@echo "  make build-frontend   Run strict TypeScript check & Vite production build"
	@echo "  make migrate          Run Alembic upgrade head on backend"
	@echo "  make docker-up        Launch PostgreSQL 16 + FastAPI + Nginx (:8080)"
	@echo "  make docker-down      Stop Docker Compose stack"

install-frontend:
	cd frontend && npm ci

dev-frontend:
	cd frontend && npm run dev

test-frontend:
	cd frontend && npm run typecheck && npm test

build-frontend:
	cd frontend && npm run build

test-backend:
	cd backend && pytest -v

migrate:
	cd backend && alembic upgrade head

security-audit:
	python scripts/verify_security.py

test: security-audit test-backend test-frontend

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down
