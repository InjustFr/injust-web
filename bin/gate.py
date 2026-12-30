#!/usr/bin/env python3
import hashlib
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

import check
import ci_plan

COVERAGE = "--coverage-crap4j var/coverage/crap4j.xml --coverage-xml var/coverage/coverage-xml --log-junit var/coverage/junit.xml"
PROCESSES = "6"
PHPUNIT = "env APP_DEBUG=0 php vendor/bin/paratest --functional --processes=%s --configuration=%s" % (PROCESSES, check.CONFIG)
COVERED_PHPUNIT = PHPUNIT.replace(" php ", " php -d pcov.enabled=1 ") + " --passthru-php='-d pcov.enabled=1'"
IMAGE = "injust-web-dev"
LOCKS = ("composer.lock", "package-lock.json")
ASSETS = ("vite.config.js", "package.json", "package-lock.json")
FRONT = ("assets/", "templates/")
PASSED = Path("var/check/passed.json")
STAMP = Path("var/check/installed")
FIXED = Path("var/check/fixed")
INSTALLED = ("vendor/composer/installed.json", "node_modules/.package-lock.json")
INSTALL = (["php", "composer", "install", "--no-interaction", "--no-progress"], ["node", "npm", "ci", "--no-audit", "--no-fund"])
NEVER_REUSED = ("audit",)
COMPARES_WITH_BASE = ("rules", "mutants", "crap-js", "mutation-js")
RUNS_PHPUNIT = ("phpunit", "crap", "mutants")
JS_CHECKS = {"depcruise": ".dependency-cruiser.cjs", "crap-js": "bin/crap-js.mjs", "mutation-js": "stryker.config.mjs"}
ONLY_THE_RULES_READ = ("docs/", "graft/", ".github/", "README.md", "CLAUDE.md", "LICENSE", "tests/test_")
FRONT_DOES_NOT_READ = ONLY_THE_RULES_READ + ("e2e/", "src/", "tests/Unit/", "tests/Functional/", "fixtures/", "migrations/", "config/", "templates/", "translations/", "deploy/", ".claude/")
PHP_DOES_NOT_READ = ONLY_THE_RULES_READ + ("assets/vue/site/", "assets/vue/components/", "assets/styles/", "e2e/", ".claude/")
NOT_READ = {
    **dict.fromkeys(("deptrac", "phpstan", "phpunit", "crap", "mutants"), PHP_DOES_NOT_READ),
    **dict.fromkeys(("vitest", "assets", *JS_CHECKS), FRONT_DOES_NOT_READ),
    "e2e": ONLY_THE_RULES_READ + ("tests/Unit/", "tests/Functional/", ".claude/"),
}
LAYOUT_CHECK = tuple("e2e/tests/support/%s.js" % name for name in ("layout", "measure", "focus", "focus-watch", "long-names"))
LAYOUT_SPECS = ("tests/layout.spec.js", "tests/focus.spec.js")
WRAPPERS = ("Api", "Web", "Console", "Mail", "Persistence", "Doctrine")
TESTED_BY = {
    "Sales": ("Functional/Api/Checkout", "Functional/Api/Orders", "Functional/Api/Withdrawal", "Functional/Web"),
    "Settings": ("Functional/Api/SettingsApiTest.php", "Functional/Api/LegalApiTest.php", "Functional/Console", "Functional/Web"),
    "Site": ("Functional/Web",),
    "Download": ("Functional/Web",),
    "Identity": ("Functional/Web/AuthenticationTest.php",),
    "Security": ("Functional/Web/AuthenticationTest.php",),
    "Contact": ("Functional/Api/Messages", "Functional/Console"),
    "Music": ("Functional/Web/Listen", "Functional/Console"),
    "Links": ("Functional/Web/Go",),
    "Doctrine": ("Functional/Persistence",),
}


def contents(root):
    files = [path for path in check.git(root, "ls-files", "-co", "--exclude-standard") if Path(root, path).is_file()]
    files += [path for path in INSTALLED if Path(root, path).is_file()]
    hashes = subprocess.run(["git", "hash-object", "--stdin-paths"], cwd=root, input="\n".join(files), check=True, capture_output=True, text=True)
    return dict(zip(files, hashes.stdout.split()))


def is_unit_test(path):
    return path.startswith("assets/") and ".test." in path


def reads(name, path):
    if name in ("assets", "e2e") and is_unit_test(path):
        return False
    return not path.startswith(NOT_READ.get(name, ()))


def fingerprint(step, files, around):
    name, command, _ = step
    read = sorted((path, digest) for path, digest in files.items() if reads(name, path))
    return hashlib.sha256(json.dumps([command, read, around(name)]).encode()).hexdigest()


def left_to_run(planned, prints, passed):
    left = {name for name, _, _ in planned if name in NEVER_REUSED or passed.get(name) != prints[name]}
    if left & {"crap", "mutants"}:
        left.add("phpunit")
    if "phpunit" in left:
        left.add("assets")
    return [(name, command, tuple(needed for needed in after if needed in left)) for name, command, after in planned if name in left]


def surroundings(base, tests):
    image = subprocess.run(["docker", "image", "inspect", "-f", "{{.Id}}", IMAGE], capture_output=True, text=True).stdout.strip()
    always = [image, date.today().isoformat()]
    start = check.git(".", "merge-base", base, "HEAD")[0]
    return lambda name: always + [start] * (name in COMPARES_WITH_BASE) + tests * (name in RUNS_PHPUNIT)


def sources_of(changed):
    return [path for path in changed if path.startswith("src/") and path.endswith(".php")]


def context_of(source):
    folders = source.split("/")[2:-1]
    while len(folders) > 1 and folders[0] in WRAPPERS:
        folders = folders[1:]
    return folders[0] if folders and folders[0] not in ("Api", "Web", "Console", "Mail", "Persistence") else None


def context_tests(root, context):
    if not context:
        return set()
    named = {
        str(folder.relative_to(root))
        for suite in ("Unit", "Functional")
        for folder in Path(root, "tests", suite).rglob(context)
        if folder.is_dir() and any(folder.rglob("*Test.php"))
    }
    return named | {"tests/" + path for path in TESTED_BY.get(context, ()) if Path(root, "tests", path).exists()}


def tests_of(root, changed):
    tests = set(check.related_tests(root, changed))
    for source in sources_of(changed):
        tests |= context_tests(root, context_of(source)) or {"tests"}
    if any(path.startswith("templates/") for path in changed):
        tests.add("tests/Functional")
    if any(path.startswith("tests/") and path.endswith(".php") and not path.endswith("Test.php") for path in changed):
        tests.add("tests")
    return sorted(path for path in tests if not any(str(parent) in tests for parent in Path(path).parents))


def steps(changed, tests, base):
    sources = sources_of(changed)
    served = [path for path in changed if not is_unit_test(path)]
    specs = [path[len("e2e/"):] for path in changed if path.startswith("e2e/tests/") and path.endswith(".spec.js")]
    if any(path.startswith(FRONT) or path in LAYOUT_CHECK for path in served):
        specs += [spec for spec in LAYOUT_SPECS if spec not in specs]
    planned = [("rules", ["make", "rules", "RULES_BASE=" + base], ())]
    if sources:
        planned.append(("deptrac", ["make", "deptrac"], ()))
    if check.analysed(changed):
        planned.append(("phpstan", ["make", "phpstan"], ()))
    if tests or (not specs and any(path in ASSETS for path in changed)):
        planned.append(("assets", ["make", "assets"], ()))
    if tests:
        command, reports = (COVERED_PHPUNIT, COVERAGE + " ") if sources else (PHPUNIT, "")
        planned.append(("phpunit", ["make", "test", "PHPUNIT=" + command, "PHPUNIT_ARGS=" + reports + "--exclude-group timing", "PHPUNIT_PROCESSES=" + PROCESSES], ("assets",)))
    if sources:
        planned.append(("crap", ["python3", "bin/crap_changed.py", *sources], ("phpunit",)))
        planned.append(("mutants", ["make", "mutation-changed", "COVERED=1", "MUTATION_BASE=" + base, "PHPUNIT_PROCESSES=" + PROCESSES], ("phpunit", "phpstan")))
    planned += [(name, command, ()) for name, command in check.script_steps(changed)]
    planned += [(name, ["make", name, "JS_BASE=" + base], ()) for name, own in JS_CHECKS.items() if any(ci_plan.matches(path, ci_plan.JS + [own]) for path in changed)]
    if any(path in LOCKS for path in changed):
        planned.append(("audit", ["make", "audit"], ()))
    if specs:
        planned.append(("e2e", ["make", "e2e", "PLAYWRIGHT_ARGS=" + " ".join(specs)], ()))
    return planned


def run_all(planned, run=check.run):
    def run_after(needed, step):
        if all([result.result() for result in needed]):
            return run(step)
        print("%-11s not run, a step it needs failed" % step[0], flush=True)
        return None

    results = {}
    with ThreadPoolExecutor(max_workers=len(planned)) as pool:
        for name, command, after in planned:
            results[name] = pool.submit(run_after, [results[needed] for needed in after], (name, command))
    return {name: result.result() for name, result in results.items()}


def stamp():
    files = [Path(path) for path in LOCKS + INSTALLED]
    return hashlib.sha256(b"".join(file.read_bytes() if file.is_file() else b"missing" for file in files)).hexdigest()


def install():
    if all(Path(path).is_file() for path in INSTALLED) and STAMP.is_file() and STAMP.read_text() == stamp():
        return True
    for service, *command in INSTALL:
        if not check.run(("install-" + service, ["docker", "compose", "run", "-T", "--rm", "--no-deps", service, *command])):
            return False
    STAMP.parent.mkdir(parents=True, exist_ok=True)
    STAMP.write_text(stamp())
    return True


def record_fixed(fixed):
    lines = FIXED.read_text().splitlines() if FIXED.is_file() else []
    staged = {"%s %s" % (meta.split()[1], path) for meta, path in (line.split("\t", 1) for line in check.git(".", "ls-files", "-s"))}
    entries = staged.intersection(lines) | {"%s %s" % (digest, path) for path, digest in fixed.items()}
    FIXED.parent.mkdir(parents=True, exist_ok=True)
    FIXED.write_text("".join(entry + "\n" for entry in sorted(entries)))


def fix_style(base):
    before = contents(".")
    passed = check.run(("style", [sys.executable, "bin/check.py", "--style", "--base", base]))
    after = contents(".")
    record_fixed({path: digest for path, digest in before.items() if after.get(path, digest) != digest})
    return passed


def prepare(base):
    source = os.environ["APP_SOURCE"]
    os.environ["APP_SOURCE"] = "./"
    try:
        return install() and fix_style(base)
    finally:
        os.environ["APP_SOURCE"] = source


def start_stack(tests):
    if not check.run(("copy", ["bin/qa-source", "up"])):
        return False
    config = check.phpunit_config(Path("phpunit.dist.xml").read_text(), tests)
    subprocess.run([*check.PHP, "sh", "-c", "mkdir -p var/check && cat > " + check.CONFIG], input=config, check=True, text=True)
    return True


def stop_stack():
    subprocess.run(["bin/qa-source", "down"], check=True)


def main(base):
    if not os.environ.get("COMPOSE_PROJECT_NAME", "").endswith("-gate"):
        print("make gate: FAILED (COMPOSE_PROJECT_NAME does not end in -gate: run `make gate`, the dev stack is left alone)")
        return 1
    os.environ.update(APP_SOURCE="app_source", POSTGRES_FSYNC="off")
    record_fixed({})
    changed = check.changed_files(".", base)
    if len(steps(changed, tests_of(".", changed), base)) > 1 or check.styled(changed):
        if not prepare(base):
            print("make gate: FAILED (prepare)")
            return 1
    tests = tests_of(".", changed)
    planned = steps(changed, tests, base)
    files, around = contents("."), surroundings(base, tests)
    prints = {step[0]: fingerprint(step, files, around) for step in planned}
    passed = json.loads(PASSED.read_text()) if PASSED.is_file() else {}
    left = left_to_run(planned, prints, passed)
    names = [name for name, _, _ in left]
    print("%d files changed since %s, %d PHPUnit files or folders to run" % (len(changed), base, len(tests)), flush=True)
    for name in [name for name in prints if name not in names]:
        print("%-11s ok       0s  (passed before on the same files)" % name, flush=True)
    results = {}
    stacked = any(name != "rules" for name in names)
    try:
        if stacked and not start_stack(tests):
            print("make gate: FAILED (copy)")
            return 1
        results = run_all(left) if left else {}
    finally:
        if stacked:
            stop_stack()
    if contents(".") == files:
        passed.update({name: prints[name] for name, result in results.items() if result})
        PASSED.parent.mkdir(parents=True, exist_ok=True)
        PASSED.write_text(json.dumps(passed))
    failed = [name for name, result in results.items() if result is False]
    print("make gate: " + ("FAILED (%s)" % ", ".join(failed) if failed else "ok"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:]))
