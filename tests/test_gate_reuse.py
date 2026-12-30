import contextlib
import io
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).parents[1] / "bin"))
import check
import gate


class GateReuseTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)

    def left(self, planned, before, now):
        def prints(files):
            return {step[0]: gate.fingerprint(step, files, lambda name: []) for step in planned}

        return [name for name, _, _ in gate.left_to_run(planned, prints(now), prints(before))]

    def test_only_the_steps_that_read_what_changed_since_they_passed_run_again(self):
        planned = gate.steps(["src/Domain/Sales/Order.php", "assets/vue/a.js", "package-lock.json"], ["tests/Unit"], "base")
        php = ["deptrac", "phpstan", "assets", "phpunit", "crap", "mutants"]
        front = ["vitest", "depcruise", "crap-js", "mutation-js"]
        before = {"src/Domain/Sales/Order.php": "1", "assets/vue/a.js": "1", "docs/a.md": "1", "e2e/tests/a.spec.js": "1"}
        for path, again in {
            "docs/a.md": ["rules", "audit"],
            "e2e/tests/a.spec.js": ["rules", "audit", "e2e"],
            "src/Domain/Sales/Order.php": ["rules", *php, "audit", "e2e"],
            "assets/vue/admin/musicForm.js": ["rules", *php, *front, "audit", "e2e"],
            "assets/vue/a.test.js": ["rules", "deptrac", "phpstan", "assets", "phpunit", "crap", "mutants", *front, "audit"],
        }.items():
            self.assertEqual(again, self.left(planned, before, {**before, path: "2"}), path)
        self.assertEqual(["audit"], self.left(planned, before, before))

    def test_a_new_base_only_concerns_the_steps_that_compare_with_it(self):
        def around(base, tests):
            with mock.patch.object(check, "git", lambda *_: [base]), mock.patch.object(subprocess, "run", lambda *_, **__: mock.Mock(stdout="image")):
                return gate.surroundings("origin/main", tests)

        names = ("rules", "phpstan", "phpunit", "crap", "mutants", "crap-js", "mutation-js", "e2e")
        changed = lambda now: [name for name in names if around("a", ["A"])(name) != now(name)]
        self.assertEqual(["phpunit", "crap", "mutants"], changed(around("a", ["A", "B"])))
        self.assertEqual(["rules", "mutants", "crap-js", "mutation-js"], changed(around("b", ["A"])))

    def test_the_mutants_never_run_on_the_coverage_of_an_earlier_gate(self):
        planned = gate.steps(["src/Domain/Sales/Order.php"], ["tests/Unit"], "base")
        prints = {step[0]: "same" for step in planned}
        left = gate.left_to_run(planned, prints, {**prints, "mutants": "escaped"})
        self.assertEqual(
            [("assets", ()), ("phpunit", ("assets",)), ("mutants", ("phpunit",))],
            [(name, after) for name, _, after in left],
        )

    def test_the_hook_refuses_only_what_would_be_committed_unformatted(self):
        hook = Path(__file__).parents[1] / ".githooks/pre-commit"
        (self.root / "make").write_text("#!/bin/sh\n")
        (self.root / "make").chmod(0o755)
        env = {**os.environ, "PATH": "%s:%s" % (self.root, os.environ["PATH"])}
        repository = self.root / "repository"
        repository.mkdir()
        previous = os.getcwd()
        os.chdir(repository)
        self.addCleanup(os.chdir, previous)
        source = Path("A.php")

        def fix(_):
            source.write_text(source.read_text().replace("bad", "good"))
            return True

        def gated():
            gate.record_fixed({})
            with mock.patch.object(check, "run", fix):
                gate.fix_style("base")
            return subprocess.run(["sh", str(hook)], env=env, capture_output=True, text=True)

        subprocess.run(["git", "init", "-q"], check=True)
        Path(".gitignore").write_text("var/\n")
        source.write_text("bad\n")
        subprocess.run(["git", "add", "."], check=True)
        for _ in range(2):
            refused = gated()
            self.assertEqual((1, True), (refused.returncode, "\nA.php\n" in refused.stdout))
        subprocess.run(["git", "add", "A.php"], check=True)
        source.write_text("good, then edited\n")
        self.assertEqual(0, gated().returncode)
        source.write_text("bad again\n")
        self.assertEqual(1, gated().returncode)
        self.assertEqual(0, gated().returncode)

    def test_a_gate_records_what_passed_on_a_checkout_nobody_edited(self):
        def run(results, edited=False):
            planned = [("rules", ["r"], ()), ("phpunit", ["p"], ())]
            ran = []
            trees = iter([{"a": "1"}, {"a": "2" if edited else "1"}])
            with mock.patch.multiple(
                gate, PASSED=self.root / "passed.json", steps=lambda *_: planned, tests_of=lambda *_: [], record_fixed=lambda _: None,
                prepare=lambda _: True, surroundings=lambda *_: lambda name: [], contents=lambda _: next(trees),
                start_stack=lambda _: ran.append("stack") or True, stop_stack=lambda: ran.append("down"),
                run_all=lambda left: ran.extend(s[0] for s in left) or {s[0]: results[s[0]] for s in left},
            ), mock.patch.object(check, "changed_files", lambda *_: []), mock.patch.dict(os.environ, {"COMPOSE_PROJECT_NAME": "a-gate"}), contextlib.redirect_stdout(io.StringIO()):
                return gate.main("base"), ran

        passing = {"rules": True, "phpunit": True}
        self.assertEqual((0, ["stack", "rules", "phpunit", "down"]), run(passing, edited=True))
        self.assertEqual((1, ["stack", "rules", "phpunit", "down"]), run({"rules": True, "phpunit": False}))
        self.assertEqual((0, ["stack", "phpunit", "down"]), run(passing))
        self.assertEqual((0, []), run(passing))
