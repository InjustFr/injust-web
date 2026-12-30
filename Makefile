ifeq ($(COMPOSE_PROJECT_NAME),)
export COMPOSE_PROJECT_NAME := $(shell basename '$(CURDIR)' | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9_-')
endif

IMAGE ?= docker.io/injust/injust-web
REMOTE_DOCKER ?= docker
DEPLOY_FILES ?= deploy/compose.yaml deploy/compose.override.yaml deploy/.env.dist deploy/README.md
CI_BUNDLE ?= ci-build.tgz

UP_SERVICES = php database node oidc mailpit
CHECKS = cs phpstan deptrac depcruise audit crap crap-js mutation-js $(if $(wildcard eslint.config.js),lint-js)
MUTATION = mutation-changed
MUTATION_BEFORE = db-test-threads $(filter crap,$(MAKECMDGOALS))
BRANCH_CHECKS = check
PHPUNIT_PROCESSES ?= 4
TEST_TOKEN ?=

E2E_RESET = $(EXEC) php-e2e rm -rf var/share/e2e
E2E_SEED = $(E2E_CONSOLE) doctrine:fixtures:load --no-interaction --env=test && $(E2E_CONSOLE) app:legal:install-defaults --env=test && $(E2E_CONSOLE) cache:pool:clear cache.contact_limiter --env=test

BASE ?= $(or $(GATE_BASE),origin/main)
JS_BASE ?= $(or $(BASE),origin/main)
JS_CHANGED = $(shell git diff --no-renames --name-only --diff-filter=AM $$(git merge-base $(JS_BASE) HEAD); git ls-files --others --exclude-standard)
JS_SKIPPED = composables i18n presentation infrastructure application
JS_RULES = $(filter-out %.test.js %.test.ts %.d.ts %/router.js %/router.ts $(JS_SKIPPED:%=assets/vue/%/%),$(filter assets/vue/%.js assets/vue/%.ts,$(JS_CHANGED)))
TS_RUNS = ^(export[[:space:]]+)?(const|let|var|function|class|enum|async|abstract|default)([^[:alnum:]_]|$$)
GATE_JS = $(sort $(filter %.js,$(JS_RULES)) $(if $(filter %.ts,$(JS_RULES)),$(shell grep -lE '$(TS_RUNS)' $(filter %.ts,$(JS_RULES)) /dev/null)))
VITEST_COVERAGE = npx vitest run --coverage.enabled --coverage.provider=v8 --coverage.reporter=json --coverage.reportsDirectory=var/coverage-js --coverage.include='assets/vue/**/*.{js,ts}' --coverage.exclude='**/*.test.{js,ts}' --coverage.exclude='**/*.d.ts' --coverage.exclude='**/router.{js,ts}' $(foreach layer,$(JS_SKIPPED),--coverage.exclude='assets/vue/$(layer)/**')

GATE_ENV = COMPOSE_PROJECT_NAME=$(COMPOSE_PROJECT_NAME)-$(shell printf '%s' '$(CURDIR)' | cksum | cut -d' ' -f1)-gate HTTP_PORT=0 DATABASE_PORT=0 OIDC_PORT=0 MAILPIT_PORT=0 JS_BASE=$(or $(BASE),origin/main) RULES_BASE=$(or $(BASE),origin/main) GATE_OWN=1
EMPTY :=
SPACE := $(EMPTY) $(EMPTY)
COMMA := ,

include common.mk

ifneq ($(TEST_TOKEN),)
PHP = $(EXEC) -e TEST_TOKEN=$(TEST_TOKEN) php
endif

ifdef GATE_OWN
ci-assets: CI = 1
endif

.PHONY: var-share-tmp git-hooks db-test-threads depcruise coverage-js js-base crap-js mutation-js ci-mutants ci-bundle ci-unbundle gate

var-share-tmp:
	mkdir -p var/share/tmp

git-hooks:
	@git config core.hooksPath .githooks

up: var-share-tmp git-hooks
ci-up: var-share-tmp
e2e-run: var-share-tmp

ifneq ($(filter fixtures,$(MAKECMDGOALS)),)
fixtures: db ## Reset the dev database with demo content and the default legal texts
	$(CONSOLE) doctrine:fixtures:load --no-interaction --purge-with-truncate
	$(CONSOLE) app:legal:install-defaults
endif

db-test-threads: db-test ## Copy the test database to app_test1..PHPUNIT_PROCESSES (PHPUnit and Infection processes)
	process=1; while [ $$process -le $(PHPUNIT_PROCESSES) ]; do \
		$(EXEC) database psql -U $(POSTGRES_USER) -d postgres -q -c "DROP DATABASE IF EXISTS app_test$$process WITH (FORCE)" -c "CREATE DATABASE app_test$$process TEMPLATE app_test" || exit 1; \
		process=$$((process + 1)); \
	done

test: $(if $(TEST_TOKEN),,db-test-threads)

crap: PHPUNIT = php -d pcov.enabled=1 vendor/bin/paratest --processes=$(PHPUNIT_PROCESSES) --passthru-php='-d pcov.enabled=1'

cs cs-fix: EXEC += -e PHP_CS_FIXER_IGNORE_ENV=1

depcruise: ## Check front-end layer dependencies
	$(RUN) --no-deps node npx depcruise assets --config .dependency-cruiser.cjs

coverage-js: ## Vitest with v8 coverage of the pure modules: var/coverage-js/coverage-final.json
	$(RUN) --no-deps node $(VITEST_COVERAGE)

js-base:
	@git merge-base $(JS_BASE) HEAD >/dev/null || { echo "The base commit \"$(JS_BASE)\" is unknown to git (shallow clone? fetch it)"; exit 1; }

crap-js: js-base coverage-js ## CRAP <= 10 on the pure modules changed since BASE
	$(if $(GATE_JS),$(RUN) --no-deps node node bin/crap-js.mjs var/coverage-js/coverage-final.json 10 $(GATE_JS),@echo "crap-js: no changed pure module")

mutation-js: js-base ## Stryker on the pure modules changed since BASE (break 80)
	$(if $(GATE_JS),$(RUN) --no-deps node npx stryker run --mutate $(subst $(SPACE),$(COMMA),$(GATE_JS)),@echo "mutation-js: no changed pure module")

ci-mutants: crap phpstan
	$(MAKE) mutation-changed COVERED=1

ci-checks: ci-mutants

gate: ## Before the pull request: what the branch changed, on a Compose project of its own, removed at the end (BASE=<commit>, default origin/main)
	mkdir -p var && lockf -k -t 3600 var/gate.lock env $(GATE_ENV) sh -c 'trap "docker compose --profile e2e down --volumes" EXIT; python3 bin/gate.py $(or $(BASE),origin/main)'

ci-bundle: ## Pack what ci-build produced for the CI test jobs (CI_BUNDLE)
	tar -czf $(CI_BUNDLE) vendor node_modules public/build $(wildcard public/bundles)

ci-unbundle: ## Unpack the ci-build output (CI_BUNDLE)
	tar -xzf $(CI_BUNDLE)
