"""Regenerate committed icon subsets after npm ci with fonttools[woff]."""
import re
from pathlib import Path
from fontTools import subset

package = Path('node_modules/@fortawesome/fontawesome-free')
css = (package / 'css/all.css').read_text()
source = '\n'.join(file.read_text() for file in Path('src').rglob('*.jsx'))

for style, weight in [('regular', 400), ('solid', 900), ('brands', 400)]:
    icons = set(re.findall(rf'fa-{style} fa-([\w-]+)', source))
    codes = {int(re.search(rf'\.fa-{icon} \{{\s+--fa: "\\([a-f0-9]+)"', css)[1], 16)
             for icon in icons}
    options = subset.Options()
    font = subset.load_font(package / f'webfonts/fa-{style}-{weight}.woff2', options)
    assert codes <= font.getBestCmap().keys()
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    # Rename the derivative under the OFL reserved font name clause.
    family = f'Lumen Icons {style.title()}'
    for record in font['name'].names:
        if record.nameID in (1, 3, 4, 6, 16):
            name = family.replace(' ', '') if record.nameID == 6 else family
            record.string = name.encode(record.getEncoding())
    font.flavor = 'woff2'
    font.save(f'public/fonts/icons/{style}.woff2')
