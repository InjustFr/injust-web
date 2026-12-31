import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1] / "bin"))
import rules_local

PAGE = "assets/vue/presentation/admin/pages/OrdersPage.vue"
TYPED = '<script setup lang="ts">\nconst a = 1;\n</script>\n'
UNTYPED = "<script setup>\nconst a = 1;\n</script>\n"


def setUpModule():
    for name in [name for name in os.environ if name.startswith("GIT_")]:
        del os.environ[name]


class UntypedFrontRuleTest(unittest.TestCase):
    def scan(self, files, config=None, deleted=()):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            subprocess.run(["git", "init", "-q"], cwd=root, check=True, capture_output=True)
            for path, text in files.items():
                (root / path).parent.mkdir(parents=True, exist_ok=True)
                (root / path).write_text(text, encoding="utf-8")
            subprocess.run(["git", "add", "-A"], cwd=root, check=True, capture_output=True)
            for path in deleted:
                (root / path).unlink()
            problems = rules_local.PER_REPO["untyped-front"](directory, [], config or {})
            return [(path, why) for path, _, why in problems]

    def refused(self, files, config=None, deleted=()):
        return [path for path, _ in self.scan(files, config, deleted)]

    def test_a_javascript_file_of_assets_is_refused(self):
        for path in ("assets/app.js", "assets/vue/a.mjs", "assets/vue/a.cjs", "assets/vue/a.jsx", "assets/vue/a.test.js"):
            [(named, why)] = self.scan({path: ""})
            self.assertEqual(path, named)
            self.assertIn("TypeScript", why)

    def test_a_file_not_yet_added_to_git_is_refused(self):
        with tempfile.TemporaryDirectory() as directory:
            subprocess.run(["git", "init", "-q", directory], check=True, capture_output=True)
            (Path(directory) / "assets").mkdir()
            (Path(directory) / "assets/new.js").write_text("", encoding="utf-8")
            problems = list(rules_local.PER_REPO["untyped-front"](directory, [], {}))
        self.assertEqual(["assets/new.js"], [path for path, _, _ in problems])

    def test_javascript_outside_assets_or_deleted_is_not_reported(self):
        files = {"e2e/a.js": "", "eslint.config.js": "", "bin/a.mjs": "", "assets/vue/domain/cents.ts": "", "assets/gone.js": ""}
        self.assertEqual([], self.refused(files, deleted=["assets/gone.js"]))

    def test_ignore_and_allow_do_not_reach_the_rule(self):
        path = "assets/app.js"
        self.assertEqual([path], self.refused({path: ""}, {"ignore": [path], "allow": {"untyped-front": [path]}}))

    def test_a_component_without_a_typescript_setup_script_is_refused(self):
        for text in (UNTYPED, "<template><p /></template>\n", '<script lang="ts">\n</script>\n', UNTYPED + '<template><code lang="ts">x</code></template>\n'):
            [(path, why)] = self.scan({PAGE: text})
            self.assertEqual(PAGE, path)
            self.assertIn('<script setup lang="ts">', why)

    def test_the_attributes_count_in_any_order_next_to_a_generic(self):
        for text in (TYPED, '<script setup generic="Row extends Record<string, number>" lang="ts">\n</script>\n', '<script lang="ts" generic="T extends Array<string>" setup>\n</script>\n'):
            self.assertEqual([], self.refused({PAGE: text}))


if __name__ == "__main__":
    unittest.main()
