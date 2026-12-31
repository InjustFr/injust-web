import os
import re
import subprocess
import sys

LAYOUT = re.compile(
    r"src/(Kernel\.php$|Site/Presentation/"
    r"|(Beats|Contact|Identity|Lessons|Links|Music|Production|Sales|Seo|Settings|Shared)/(Domain|Application|Infrastructure|Presentation)/)"
)


def rule_layout(path, text, config):
    if path.startswith("src/") and path.endswith(".php") and not LAYOUT.match(path):
        yield 1, "a file of src/ lives in src/<Context>/<Layer>/ (Site has Presentation only)"


SCRIPT_TAG = re.compile(r"<script\b(?:[^>\"']|\"[^\"]*\"|'[^']*')*>")
TYPED_SCRIPT = re.compile(r"""\slang=["']ts["']""")
SETUP_SCRIPT = re.compile(r"\ssetup[\s=>]")


def untyped(root, path):
    if path.endswith((".js", ".mjs", ".cjs", ".jsx")):
        return True
    if not path.endswith(".vue"):
        return False
    with open(os.path.join(root, path), encoding="utf-8") as handle:
        tags = SCRIPT_TAG.findall(handle.read())
    return not any(TYPED_SCRIPT.search(tag) and SETUP_SCRIPT.search(tag) for tag in tags)


def rule_untyped_front(root, files, config):
    listed = subprocess.run(["git", "ls-files", "-z", "-co", "--exclude-standard", "--", "assets"], cwd=root, check=True, capture_output=True, text=True).stdout.split("\0")
    for path in listed:
        if os.path.isfile(os.path.join(root, path)) and untyped(root, path):
            yield path, 1, 'write it in TypeScript (a component: <script setup lang="ts">)'


def rule_own_tests(root, files, config):
    tests = "tests/test_rules_local.py"
    env = {name: value for name, value in os.environ.items() if not name.startswith("GIT_")}
    run = subprocess.run([sys.executable, "-m", "unittest", tests], cwd=root, env=env, capture_output=True, text=True)
    if run.returncode:
        sys.stderr.write(run.stderr)
        yield tests, 1, "the tests of the house rules fail"


PER_FILE = {"layout": rule_layout}
PER_REPO = {"own-tests": rule_own_tests, "untyped-front": rule_untyped_front}
