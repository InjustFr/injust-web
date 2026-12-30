import re

LAYOUT = re.compile(
    r"src/(Kernel\.php$|Site/Presentation/"
    r"|(Beats|Contact|Identity|Lessons|Links|Music|Production|Sales|Seo|Settings|Shared)/(Domain|Application|Infrastructure|Presentation)/)"
)


def rule_layout(path, text, config):
    if path.startswith("src/") and path.endswith(".php") and not LAYOUT.match(path):
        yield 1, "a file of src/ lives in src/<Context>/<Layer>/ (Site has Presentation only)"


PER_FILE = {"layout": rule_layout}
