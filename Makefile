.PHONY: up down migrate seed test boundaries backup restore

up:
	docker compose up -d --build --wait --wait-timeout 120

down:
	docker compose down -v

# The runner (db/migrate.ts) reads MIGRATION_DATABASE_URL, falling back to
# DATABASE_URL when unset.
migrate:
	docker compose exec -T core pnpm run migrate

seed:
	docker compose exec -T core pnpm run seed

test:
	pnpm test

boundaries:
	pnpm exec depcruise --config .dependency-cruiser.js src

backup:
	@echo "backup: not implemented" >&2; exit 1

restore:
	@echo "restore: not implemented" >&2; exit 1
