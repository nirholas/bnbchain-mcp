"""MkDocs hook: publish the repository's llms.txt and llms-full.txt at the site root.

The two files live at the repository root so GitHub readers and agents find them
next to the README. This hook copies them into the built site, so there is one
source of truth and the site serves them as text/plain.
"""

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ("llms.txt", "llms-full.txt")


def on_post_build(config, **kwargs):
    site_dir = Path(config["site_dir"])
    for name in FILES:
        shutil.copyfile(ROOT / name, site_dir / name)
