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

# pg_dump and psql run inside the compose db container, so they match the
# server's major version and nothing Postgres-related is needed on the host.
# --clean --if-exists makes the dump drop each object before recreating it,
# so a restore works on a database whose tables already exist.
backup:
	@mkdir -p backups; file="backups/$$(date -u +%Y-%m-%dT%H-%M-%SZ).sql"; docker compose exec -T db pg_dump -U postgres -d ats --clean --if-exists > "$$file" || { rm -f "$$file"; echo "backup: pg_dump failed" >&2; exit 1; }; echo "backup written to $$file"

# FILE= is a dump under backups/, given by name (or as backups/<name>).
restore:
	@test -n "$(FILE)" || { echo "usage: make restore FILE=<dump under backups/>" >&2; exit 1; }; file="backups/$(notdir $(FILE))"; test -f "$$file" || { echo "restore: $$file not found" >&2; exit 1; }; docker compose exec -T db psql -U postgres -d ats -q -v ON_ERROR_STOP=1 --single-transaction < "$$file" > /dev/null && echo "restored from $$file"
