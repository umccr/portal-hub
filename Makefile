.PHONY: *

# The dev server runs on http://localhost:3000 only: that origin is the one registered as a
# sign-in redirect on the shared portal Cognito app client.

# Deployment is owned by umccr/frontend-unimelb: a push to main runs its PortalHubApp CodePipeline,
# which builds this app and syncs build/ to the root of the portal site. There is deliberately no
# deploy target here. A hand-rolled `aws s3 cp` would differ from the pipeline in ways that are easy
# to miss and hard to debug: it would not prune the previous build, would not set the Cache-Control
# headers that stop a deploy breaking an open session, and could overwrite the env.js the portal's
# env config Lambda writes, or another portal app's files under the same bucket.

start:
	@pnpm run start

install:
	@pnpm install
	@pre-commit install

lint:
	@pnpm lint

lint-fix:
	@pnpm lint:fix

format:
	@pnpm format

format-check:
	@pnpm format:check

check: lint format-check
	@pnpm audit
	@if command -v pre-commit >/dev/null 2>&1; then pre-commit run --all-files; else echo "pre-commit not installed; skipping pre-commit hooks"; fi

test:
	@pnpm test

fix: lint-fix format

audit-fix:
	@pnpm audit --fix=override
