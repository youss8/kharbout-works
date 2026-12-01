# Two designs for Kharbout Works

[Open the side-by-side comparison](http://127.0.0.1:4416/). Choose a starting page, then switch between Desktop and Phone. The previews scroll and navigate independently. **Full size** opens the current location of its preview in a new tab. **Reset both previews** returns both to the selected starting page.

Open [the saved comparison](index.html) directly from disk to switch between the captured desktop and phone homepages offline.

| Design choice | Ratio Press · Design Taste Frontend | System Assembly · UI UX Pro Max |
| --- | --- | --- |
| First impression | A working portfolio calculation sits beside Youssef’s introduction. The 90-fin graphic shows 61 retained placements. | An exploded illustration of an endpoint introduces the IT helpdesk case study. A working portfolio and HR demo follows. |
| What visitors do first | Change the rollup method or switch to a leave request. The illustration changes with the calculation. | Explore the systems, open the featured case study, or go directly to the CV. |
| Finding the rest of the work | Case studies, Library, Lab and CV anchor the desktop navigation. The Library groups the Vault, AI toolkit, skills and templates. | All seven sections stay visible in the desktop navigation. Collection shortcuts lead into specific tasks. Guides, source files and the CV have section menus. |
| Visual language | Chivo type, deep teal ink on a pale background, fine rules and yellow-green data marks. Dark mode uses deep teal surfaces. | Bold Archivo headlines, Space Grotesk body text, cobalt actions and black rules. Dark mode uses charcoal surfaces. |

## Compare a real task

- **Understand the math.** On Home, change *Pooled ratio* to *Site average*. The same records produce 67.8% and 59.6%. Decide which design makes that difference easier to explain.
- **Find reusable code.** Start at the Vault. Find the funding Sankey, change its preview size, then open its React source. Use **Full size** to view an individual Vault example as a standalone page.
- **Read on a phone.** Select *UX Copy · Example status* and switch to Phone. Inspect the example status, navigate to another section, and try returning to the directory.

## Verification

Both preview origins served all 225 HTML documents from the workbench build. In Chrome, 18 existing interaction tests passed on each concept, including keyboard search, RTL guide navigation, template export, copying source, changing CV formats and reaching all six demos. Thirteen representative page types also fit at widths of 320, 390 and 1440 pixels. The launcher’s page switching, phone view, full-size links and offline captures were checked separately.

Design Taste Frontend’s own landing-page checker finished its third pass with **32 open style findings** on the Ratio Press homepage. These cover visual coverage, calls to action, heading copy and scale, motion detection, section height and whitespace, and grid and container alignment. The final pass reported zero text-contrast findings. The preview retains the live demo and content-driven sections so you can judge those trade-offs in use.

## Run locally

From the repository root with Node.js 24 and the workbench dependencies installed, run:

```sh
npm run build
node docs/design/workbench-comparison/serve.mjs
```

An existing workbench build in `dist/` is sufficient. The server binds to loopback. It serves the comparison on port 4416, Ratio Press on 4417, and System Assembly on 4418. To use a different set of three consecutive ports, pass the first port as an argument.

Each concept has its own layout, style sheet, script and artwork. The preview server applies them when it serves the built Astro HTML. Each origin has its own browser storage for preferences and local drafts. Both designs use the same workbench content, React and Alpine interactions, downloadable source, example statuses and CV print formats.
