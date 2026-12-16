# Embedded Pulse prototype

This directory contains the static prototype used by the portfolio's full-prototype link.

Portfolio-specific responsive rules live in `responsive.css`, loaded after the exported stylesheet. The exported application uses the `ok` scenario. The scenario control panel has been removed from the application layout.

The portfolio links directly to `index.html#/risks`. Pulse's default page, desktop navigation, and accessible labels are in English, with `lang="en"` on the document. At widths up to 1023px, the Pulse page follows Figma's Adaptive frame `40001506:53893` in file `siTADtmH2gJn0KVViHyS3d`: compact back navigation, 56px status avatar, and four risk cards in two columns. The patent card remains available in the desktop layout. Original mobile SVG assets are stored in `assets/mobile/`.

When replacing the static export, retain these customizations and update the script's content hash in `index.html`. The separate Pulse project's newer work is not automatically copied into this demo.
