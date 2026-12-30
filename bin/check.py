#!/usr/bin/env python3
import argparse
import json
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import ci_plan

PHP = ["docker", "compose", "exec", "-T", "php"]
PHP_ALONE = ["docker", "compose", "run", "-T", "--rm", "--no-deps", "php"]
NODE = ["docker", "compose", "run", "-T", "--rm", "--no-deps", "node", "npx"]
CONFIG = "var/check/phpunit.xml"
STYLED = ("src/", "tests/", "fixtures/", "migrations/", "config/", "public/")
ANALYSED = ("src/", "tests/", "fixtures/")
LAYERS = ("Domain", "Application", "Infrastructure", "Presentation")


def git(root, *args):
    return subprocess.run(["git", *args], cwd=root, check=True, capture_output=True, text=True).stdout.splitlines()


def changed_files(root, base):
    start = git(root, "merge-base", base, "HEAD")[0]
    return sorted({*git(root, "diff", "--name-only", "--no-renames", "--diff-filter=d", start), *git(root, "ls-files", "-o", "--exclude-standard")})


def php(changed, folders):
    return [path for path in changed if path.endswith(".php") and path.startswith(folders)]


def scripts(changed, folders):
    return [path for path in changed if path.endswith((".js", ".ts", ".vue")) and path.startswith(folders)]


def styled(changed):
    return php(changed, STYLED)


def analysed(changed):
    return php(changed, ANALYSED)


def script_steps(changed):
    served = scripts(changed, "assets/")
    served += [path for path in changed if path.startswith("assets/") and path.endswith(".json")]
    return [("vitest", NODE + ["vitest", "related", "--run", *served])] if served else []


def php_name(path):
    return "App\\" + path[len("src/"):-len(".php")].replace("/", "\\")


def follow_file_limits(root, base="origin/main"):
    rules = Path(root, "rules.json")
    before, opening, limits = rules.read_bytes().decode().partition('"fileLimits": {')
    if not opening:
        return
    start = git(root, "merge-base", base, "HEAD")[0]
    if not git(root, "ls-tree", "--name-only", start, "rules.json"):
        return
    allowed = json.loads("\n".join(git(root, "show", start + ":rules.json"))).get("fileLimits", {})
    for path, most in allowed.items():
        lines = len(Path(root, path).read_text().splitlines()) if Path(root, path).is_file() else 0
        limits = re.sub(
            r'("%s": )(\d+)' % re.escape(path),
            lambda entry: entry[1] + str(lines if 0 < lines <= most else max(most, int(entry[2]))),
            limits,
            count=1,
        )
    rules.write_bytes((before + opening + limits).encode())


def mirrored_folders(root, source):
    folders = list(Path(source).parts[1:-1])
    while any(part not in LAYERS for part in folders):
        for mirror in (folders, [part for part in folders if part not in LAYERS]):
            found = [str(Path(suite, *mirror)) for suite in ("tests/Unit", "tests/Functional") if any(Path(root, suite, *mirror).rglob("*Test.php"))]
            if found:
                return found
        folders.pop()
    return ["tests"]


def related_tests(root, changed):
    tests = {path for path in changed if path.startswith("tests/") and path.endswith("Test.php")}
    files = {str(file.relative_to(root)): set(file.read_text().splitlines()) for file in Path(root, "tests").rglob("*Test.php")}
    for source in php(changed, "src/"):
        imported = "use %s;" % php_name(source)
        name = Path(source).stem + "Test.php"
        found = {path for path, lines in files.items() if Path(path).name == name or imported in lines}
        tests.update(found or mirrored_folders(root, source))
    if any(path.startswith("translations/") for path in changed):
        tests.add("tests/Functional")
    return sorted(path for path in tests if not any(str(parent) in tests for parent in Path(path).parents))


def phpunit_config(source, tests):
    source = source.replace('bootstrap="', 'bootstrap="../../').replace('cacheDirectory="', 'cacheDirectory="../../')
    source = source.replace("<directory>src<", "<directory>../../src<")
    kind = lambda path: "file" if path.endswith(".php") else "directory"
    entries = "".join("<%s>../../%s</%s>" % (kind(path), path, kind(path)) for path in tests)
    return re.sub(r"<testsuites>.*</testsuites>", '<testsuites><testsuite name="check">%s</testsuite></testsuites>' % entries, source, flags=re.S)


def run(step):
    name, command = step
    started = time.monotonic()
    result = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, text=True)
    passed = result.returncode == 0
    log = Path("var/check", name + ".log")
    log.parent.mkdir(parents=True, exist_ok=True)
    log.write_text(result.stdout)
    report = "%-11s %s %3ds" % (name, "ok    " if passed else "FAILED", time.monotonic() - started)
    if not passed:
        report = "%s  (whole output: %s)\n%s" % (report, log, "\n".join(result.stdout.splitlines()[-80:]))
    print(report, flush=True)
    return passed


def together(steps):
    with ThreadPoolExecutor() as pool:
        return all(list(pool.map(run, steps)))


def main():
    parser = argparse.ArgumentParser(description="Checks only what changed: its style, its types and its tests.")
    parser.add_argument("--base", default="origin/main", help="compare with this commit (the last one checked, after a fix)")
    parser.add_argument("--style", action="store_true", help="fix the style of what changed, and nothing else")
    parser.add_argument("tests", nargs="*", help="more PHPUnit files or folders to run")
    options = parser.parse_args()
    changed = [path for path in changed_files(".", options.base) if Path(path).is_file()]
    fixable, read = styled(changed), analysed(changed)
    linted = scripts(changed, ("assets/", "e2e/"))
    tests = sorted({*related_tests(".", changed), *options.tests})
    if not options.style:
        print("%d files changed since %s, %d PHPUnit files to run" % (len(changed), options.base, len(tests)), flush=True)

    style = []
    if fixable:
        style.append(("cs-fix", (PHP_ALONE if options.style else PHP) + ["vendor/bin/php-cs-fixer", "fix", "--config=.php-cs-fixer.dist.php", "--path-mode=intersection", "--", *fixable]))
    if linted and Path("eslint.config.js").is_file():
        style.append(("eslint", NODE + ["eslint", "--fix", "--max-warnings", "0", *linted]))
    if options.style:
        return 0 if together(style) else 1
    quick = [("rules", ["make", "rules"])]
    if read:
        quick.append(("deptrac", ["make", "deptrac"]))
    passed = together(style)
    follow_file_limits(".")
    if not (passed and together(quick)):
        print("make check: FAILED, the types and the tests did not run")
        return 1

    slow = []
    if read:
        slow.append(("phpstan", PHP + ["vendor/bin/phpstan", "analyse", "--no-progress", "--memory-limit=1G", *read]))
    if linted and Path("tsconfig.json").is_file():
        slow.append(("vue-tsc", NODE + ["--no-install", "vue-tsc", "--noEmit"]))
    slow += script_steps(changed)
    if tests:
        if any(not path.startswith("tests/Unit") for path in tests):
            if not run(("databases", ["make", *(ci_plan.make_variable("MUTATION_BEFORE") or ["db-test"])])):
                print("make check: FAILED (databases)")
                return 1
        processes = (ci_plan.make_variable("PHPUNIT_PROCESSES") or ["4"])[0]
        Path(CONFIG).parent.mkdir(parents=True, exist_ok=True)
        Path(CONFIG).write_text(phpunit_config(Path("phpunit.dist.xml").read_text(), tests))
        slow.append(("phpunit", PHP + ["vendor/bin/paratest", "--processes=" + processes, "--configuration=" + CONFIG, "--exclude-group=timing"]))
    passed = together(slow)
    print("make check: " + ("ok" if passed else "FAILED"))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
