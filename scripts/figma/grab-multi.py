# plan 98 1.4: splits the text a readback.figma.js run returned (it starts with MULTI, sections "@@<screen>") into data/compact/<screen>.txt
# python3 scripts/figma/grab-multi.py <file holding the returned text>
import sys, pathlib
here = pathlib.Path(__file__).parent
text = pathlib.Path(sys.argv[1]).read_text()
assert text.lstrip().startswith("MULTI"), "not a readback result (no MULTI header)"
for part in text.split("@@")[1:]:
    name, body = part.split("\n", 1)
    (here / "data" / "compact" / f"{name.strip()}.txt").write_text(body.strip() + "\n")
    print(name.strip(), len(body.strip().splitlines()))
