MAKEFLAGS += --no-print-directory

HOST ?= 0.0.0.0
PORT ?= 5173

package-lock.json: package.json
	@npm install --package-lock-only

node_modules/initialized: package-lock.json
	@npm ci
	@touch node_modules/initialized

.PHONY: setup
setup: node_modules/initialized

.PHONY: dev
dev: setup
	@npm run dev -- --host $(HOST) --port $(PORT)

.PHONY: test
test: setup
	@npm test

.PHONY: lint
lint: setup
	@npm run lint
	@npx tsc -b

.PHONY: build
build: setup
	@npm run build

.PHONY: preview
preview: build
	@npm run preview -- --host $(HOST)
