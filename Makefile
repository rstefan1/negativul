# Local tools live in bin/ (ignored by git); nothing is installed system-wide.
BIN      := bin
VENV     := $(BIN)/venv
PYTHON   := $(VENV)/bin/python
NODE     := $(VENV)/bin/node
BROWSERS := $(abspath $(BIN))/browsers
STAMP    := $(BIN)/.installed
RUN      := PLAYWRIGHT_BROWSERS_PATH=$(BROWSERS)

.PHONY: help tools test test-content test-chapters test-walk clean-tools

help:
	@echo "make tools          install pinned Node, Playwright and Chromium into bin/"
	@echo "make test           run every test"
	@echo "make test-content   validate chapters, facts, places and images (seconds)"
	@echo "make test-chapters  play the prologue and chapters 1-7 in six combinations (about 20 min)"
	@echo "make test-walk      check the 3D walk of chapter 1"
	@echo "make clean-tools    delete bin/"

tools: $(STAMP)

$(STAMP): tools/requirements.txt
	python3 -m venv $(VENV)
	$(PYTHON) -m pip install --quiet --upgrade pip
	$(PYTHON) -m pip install --quiet -r tools/requirements.txt
	$(RUN) $(PYTHON) -m playwright install chromium
	touch $@

test: test-content test-chapters test-walk

test-content: $(STAMP)
	$(NODE) tools/validate-content.mjs

test-chapters: $(STAMP)
	$(RUN) $(PYTHON) tests/chapter.py

test-walk: $(STAMP)
	$(RUN) $(PYTHON) tests/walk.py

clean-tools:
	rm -rf $(BIN)
