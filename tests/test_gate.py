import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).parents[1]
sys.path.insert(0, str(ROOT / "bin"))
import check
import crap_changed
import gate
from tests.test_gate_reuse import GateReuseTest

SALES_TESTS = ["tests/Functional/Api/Checkout", "tests/Functional/Api/Orders", "tests/Functional/Api/Withdrawal"]


class GateTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        for path in (
            "tests/Unit/Domain/Sales/OrderTest.php",
            "tests/Functional/Api/Checkout/CheckoutTest.php",
            "tests/Functional/Api/Orders/OrdersTest.php",
            "tests/Functional/Api/Withdrawal/WithdrawalTest.php",
            "tests/Functional/Web/HomeTest.php",
        ):
            self.write(path)

    def write(self, path, content=""):
        (self.root / path).parent.mkdir(parents=True, exist_ok=True)
        (self.root / path).write_text(content)

    def steps(self, *changed):
        return {name: command for name, command, _ in gate.steps(list(changed), gate.tests_of(self.root, list(changed)), "base")}

    def test_changed_code_is_analysed_tested_with_coverage_and_mutated(self):
        steps = self.steps("src/Domain/Sales/Order.php")
        self.assertEqual(["rules", "deptrac", "phpstan", "assets", "phpunit", "crap", "mutants"], list(steps))
        self.assertIn("pcov.enabled=1", " ".join(steps["phpunit"]))
        self.assertIn("MUTATION_BASE=base", steps["mutants"])
        self.assertIn("PHPUNIT_PROCESSES=6", steps["mutants"])
        self.assertIn("PHPUNIT_PROCESSES=6", steps["phpunit"])

    def test_changed_tests_run_without_coverage(self):
        steps = self.steps("tests/Unit/Domain/Sales/OrderTest.php")
        self.assertEqual(["rules", "phpstan", "assets", "phpunit"], list(steps))
        self.assertNotIn("pcov", " ".join(steps["phpunit"]))

    def test_a_context_runs_its_folders_and_those_of_the_table(self):
        tests = gate.tests_of(self.root, ["src/Domain/Sales/Order.php"])
        self.assertEqual(SALES_TESTS + ["tests/Functional/Web", "tests/Unit/Domain/Sales"], tests)

    def test_code_of_no_context_runs_every_test_once(self):
        for path in ("src/Kernel.php", "src/Application/Transaction.php", "tests/Support/FakeAccounts.php"):
            self.assertEqual(["tests"], gate.tests_of(self.root, [path, "tests/Functional/Web/HomeTest.php"]), path)

    def test_the_context_is_the_folder_after_the_layer_or_the_one_below_a_wrapper(self):
        for path, context in {
            "src/Domain/Sales/Order.php": "Sales",
            "src/Presentation/Api/Music/A.php": "Music",
            "src/Presentation/Web/Download/A.php": "Download",
            "src/Infrastructure/Persistence/Doctrine/Links/A.php": "Links",
            "src/Infrastructure/Persistence/Doctrine/DoctrineTransaction.php": "Doctrine",
            "src/Infrastructure/Mail/Sales/A.php": "Sales",
            "src/Infrastructure/Mail/SymfonyContactMails.php": None,
            "src/Kernel.php": None,
        }.items():
            self.assertEqual(context, gate.context_of(path), path)

    def test_every_context_of_src_has_tests_and_every_table_entry_exists(self):
        contexts = {gate.context_of(str(path.relative_to(ROOT))) for path in (ROOT / "src").rglob("*.php")} - {None}
        self.assertEqual([], sorted(context for context in contexts if not gate.context_tests(ROOT, context)), "add them to TESTED_BY")
        missing = [path for paths in gate.TESTED_BY.values() for path in paths if not (ROOT / "tests" / path).exists()]
        self.assertEqual([], missing)

    def test_a_component_is_tested_checked_and_browsed(self):
        steps = self.steps("assets/vue/site/islands/Countdown.vue")
        self.assertEqual(["rules", "vitest", "depcruise", "crap-js", "mutation-js", "e2e"], list(steps))
        self.assertEqual("PLAYWRIGHT_ARGS=tests/layout.spec.js tests/focus.spec.js", steps["e2e"][-1])
        self.assertIn("JS_BASE=base", steps["crap-js"])

    def test_templates_browse_and_run_the_functional_tests_and_translations_only_the_latter(self):
        self.assertEqual(["rules", "assets", "phpunit", "e2e"], list(self.steps("templates/site/home.html.twig")))
        self.assertEqual(["rules", "assets", "phpunit"], list(self.steps("translations/messages.fr.yaml")))
        self.assertEqual(["tests/Functional"], gate.tests_of(self.root, ["templates/site/home.html.twig"]))

    def test_changed_specs_and_the_layout_specs_run_once(self):
        changed = ("e2e/tests/layout.spec.js", "e2e/tests/music.spec.js", "e2e/tests/support/measure.js")
        self.assertEqual("PLAYWRIGHT_ARGS=tests/layout.spec.js tests/music.spec.js tests/focus.spec.js", self.steps(*changed)["e2e"][-1])
        self.assertNotIn("e2e", self.steps("e2e/tests/support/session.js"))

    def test_build_files_locks_and_check_configurations(self):
        self.assertIn("assets", self.steps("vite.config.js"))
        self.assertNotIn("e2e", self.steps("vite.config.js"))
        self.assertIn("audit", self.steps("composer.lock"))
        self.assertIn("audit", self.steps("package-lock.json"))
        for path, name in ((".dependency-cruiser.cjs", "depcruise"), ("stryker.config.mjs", "mutation-js"), ("bin/crap-js.mjs", "crap-js")):
            self.assertEqual(["rules", name], list(self.steps(path)))

    def test_only_the_house_rules_read_documentation(self):
        self.assertEqual(["rules"], list(self.steps("docs/a.md", "CLAUDE.md")))

    def test_a_step_is_not_run_when_one_it_needs_failed(self):
        ran = []
        results = gate.run_all([("a", ["a"], ()), ("b", ["b"], ("a",)), ("c", ["c"], ())], lambda step: ran.append(step[0]) or step[0] != "a")
        self.assertEqual({"a": False, "b": None, "c": True}, results)
        self.assertEqual(["a", "c"], sorted(ran))

    def test_the_crap_limits_are_read_for_the_changed_classes_only(self):
        report = "\n".join((
            "   12.00  complexity  4  coverage  20.00%  App\\Domain\\Sales\\Order::total",
            "   30.00  complexity  5  coverage   0.00%  App\\Domain\\Sales\\OrderLine::total",
        ))
        self.assertEqual(report.splitlines()[:1], crap_changed.problems(report, ["src/Domain/Sales/Order.php"]))


FAKE_DOCKER = """#!/bin/sh
echo "$*" >> "$CALLS"
"""


class GuardTest(unittest.TestCase):
    def test_the_copy_refuses_to_start_without_its_settings_before_any_docker_command(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "bin").mkdir()
            (root / "bin/qa-source").write_bytes((ROOT / "bin/qa-source").read_bytes())
            (root / "docker").write_text(FAKE_DOCKER)
            (root / "docker").chmod(0o755)
            (root / "kept").write_text("kept")
            for settings, named in (
                ({"COMPOSE_PROJECT_NAME": "x-gate"}, "APP_SOURCE"),
                ({"COMPOSE_PROJECT_NAME": "x-gate", "APP_SOURCE": "./"}, "APP_SOURCE"),
                ({"APP_SOURCE": "app_source", "COMPOSE_PROJECT_NAME": "injust-web"}, "COMPOSE_PROJECT_NAME"),
            ):
                for command in ("up", "down"):
                    env = {"PATH": "%s:%s" % (root, os.environ["PATH"]), "CALLS": str(root / "calls"), **settings}
                    result = subprocess.run(["bash", str(root / "bin/qa-source"), command], env=env, capture_output=True, text=True)
                    self.assertNotEqual(0, result.returncode)
                    self.assertIn(named, result.stderr)
            self.assertFalse((root / "calls").exists())
            self.assertEqual("kept", (root / "kept").read_text())

    def test_the_gate_refuses_a_project_that_is_not_its_own(self):
        with mock.patch.dict(os.environ, {"COMPOSE_PROJECT_NAME": "injust-web"}), mock.patch.object(check, "git") as git:
            self.assertEqual(1, gate.main("base"))
            git.assert_not_called()


if __name__ == "__main__":
    unittest.main()
