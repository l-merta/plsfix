# Short commands for Docker. Run `make help` to see them all.

COMPOSE_DEV   = docker compose --env-file=./.env -f docker-compose-dev.yml   -p plsfix-dev
COMPOSE_STAGE = docker compose --env-file=./.env -f docker-compose-stage.yml -p plsfix-stage
COMPOSE_PROD  = docker compose --env-file=./.env -f docker-compose-prod.yml  -p plsfix-prod

.PHONY: help up-dev down-dev up-stage down-stage up-prod down-prod logs-stage logs-prod build migrate test

help:
	@echo "make up-dev      start MySQL + phpMyAdmin + Mailpit for local dev (then: npm run dev)"
	@echo "make down-dev    stop them"
	@echo "make migrate     apply DB migrations to your local DB"
	@echo "make test        run the tests"
	@echo "make build       build the production Docker image locally"
	@echo "make up-stage    (server) pull + restart staging"
	@echo "make up-prod     (server) pull + restart production"
	@echo "make logs-stage / logs-prod   follow the container logs"

## Local development
up-dev:
	$(COMPOSE_DEV) down --remove-orphans
	$(COMPOSE_DEV) up -d

down-dev:
	$(COMPOSE_DEV) down

migrate:
	npx prisma migrate deploy

test:
	npm test

build:
	docker build -t lmerta/plsfix:local .

## Server (used by the GitHub Actions deploy)
up-stage:
	$(COMPOSE_STAGE) pull
	$(COMPOSE_STAGE) down --remove-orphans
	$(COMPOSE_STAGE) up -d

down-stage:
	$(COMPOSE_STAGE) down

logs-stage:
	$(COMPOSE_STAGE) logs -f --tail=100

up-prod:
	$(COMPOSE_PROD) pull
	$(COMPOSE_PROD) down --remove-orphans
	$(COMPOSE_PROD) up -d

down-prod:
	$(COMPOSE_PROD) down

logs-prod:
	$(COMPOSE_PROD) logs -f --tail=100

prune:
	docker system prune -f
