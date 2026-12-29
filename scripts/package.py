"""Produce repeatable ZIPs using tracked paths from the specified Git commit."""
import hashlib
from pathlib import Path
import subprocess
import zipfile

def git(*args):
    return subprocess.check_output(["git", *args])

revision = git("rev-parse", "HEAD").decode().strip()
root = "capuchin-signature-builder-" + revision[:12]
out = Path("release")
out.mkdir(exist_ok=True)
paths = sorted(git("ls-tree", "-r", "--name-only", "-z", revision).decode().strip("\0").split("\0"))
checksums = []
for kind in ("source", "site"):
    path = out / (root + "-" + kind + ".zip")
    with zipfile.ZipFile(path, "w") as archive:
        for name in paths:
            if kind == "site" and not name.startswith("docs/") and name not in ["LICENSE", "NOTICE.md"]:
                continue
            dest = root + "/" + name if kind == "source" else name.removeprefix("docs/")
            archive.writestr(zipfile.ZipInfo(dest), git("show", revision + ":" + name), zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(path) as check:
        assert check.testzip() is None
    checksums.append(hashlib.sha256(path.read_bytes()).hexdigest() + "  " + path.name)
(out / "SHA256SUMS").write_text("\n".join(checksums) + "\n")
print("\n".join(checksums))
