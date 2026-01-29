#!/usr/bin/env sh

docker compose -f docker-compose.yml --env-file .env  --env-file .env.local up --build -d