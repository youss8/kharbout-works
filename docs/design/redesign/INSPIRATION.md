# Inspiration analysis: what the best portfolios do, and what we take

Researched 1 December 2026 for the "Marked Up" redesign. Sources: [Refero styles](https://refero.design/styles), [SiteBuilderReport: 29 developer and designer portfolios](https://www.sitebuilderreport.com/inspiration/web-developer-designer-portfolios) and [Muzli: 60+ portfolio websites](https://muz.li/inspiration/portfolio-website/). I also visited the standout sites themselves in a browser.

## 1. What each source is actually good for

| Source | What it really contains | Value for us |
| --- | --- | --- |
| **Refero styles** | A taxonomy of 49 visual styles (for example “Bold sans headlines”, “Black with one accent”, “Monospace & terminal”, “Bento grid”, “Cream & serif”, “Cinematic dark”, “Developer tool”, “Portfolio”). Each style is shown as **a type specimen plus a four-colour palette plus one screen**. About 1,000 portfolio styles sit behind a sign-in. | **High for positioning.** It shows which looks are crowded. Our light paper with blue-black ink and a single highlighter yellow matches none of its 49 named styles. The nearest are “Bold sans headlines” and “Black with one accent”, and Refero has no yellow-led style. Refero's definition of a style is also a good discipline: two typefaces and four colours, which is what DESIGN.md already locks. |
| **SiteBuilderReport** | 29 sites with one paragraph each. Twelve are Squarespace, and most are freelancers selling to clients. None is described as interactive storytelling. | **Low for visuals, useful as a warning.** This is what a “standard” developer portfolio looks like in 2026, and it's exactly what we must not resemble. Its advice is sound: *show, don't tell*, be specific about your stack, link GitHub, and put testimonials where clients look. |
| **Muzli** | 60 visible cards, about half of them sellable templates (15 from one template studio). Two FAQ blocks with real advice. | **Medium.** The thumbnails show the 2026 visual trends clearly, and the FAQ gives the best hiring advice of the three (below). |

## 2. The standouts, visited first-hand

| Site | Concept | What makes it memorable | Take or leave |
| --- | --- | --- | --- |
| **c-na.dev** (Sina Gholizadeh, senior front-end) | A retro 3D desk you can explore | **Two doors in the hero:** “Explore the desktop” for play and “Scroll to see the work” for recruiters. Every project leads with an outcome and the role (“300,000+ users · Full-stack engineer”). | **Take the two-door idea and outcome-first lines.** Leave the WebGL: on first load the canvas was a black screen. |
| **tomdekoning.work** | Dark with one orange accent and an agency voice | A full-width statement whose **letters fill with colour as you scroll** (“I BU|ILD BRANDS THAT TURN HEADS”), clip-path image reveals and a “01/07” project counter | **Take scroll-filled type, recoloured as our highlighter.** Leave the preloader and the dark-plus-orange look, which is the most common look in the Muzli grid. |
| **diana.lu** (interaction designer) | The portfolio as an **exhibition** | A hand-drawn figure at the entrance, “Exhibition this way →” moving sideways through the work, and a floating card that keeps **Works / Me / Resume** one click away | **Take the always-reachable CV.** Our sideways journey already covers the exhibition idea. |
| **nick.design** (Framer developer) | A quiet, dark studio | A one-sentence value statement with **bold keywords**, skill chips and very large project media | **Take big real product media.** Leave the purple gradient glows, which are a generic AI-startup look. |
| **patricktischendorf.de** (Webflow developer, Germany) | A German-language freelancer site | Project screenshots **fan out of a stack** into the hero. Written fully in German, with a client testimonial. | **Take the German-language lesson.** Leave the intro animation. It delays content, and the page also showed a horizontal scrollbar. |
| **Muzli thumbnails** (Đạt Đỗ, Kristin Watson, Leslie Alexander, tomdekoning) | Name-as-poster heroes | **Edge-to-edge names** in huge type, usually over a portrait photo | **Take the giant name for the footer only.** The hero has to state the value to a recruiter, not just a name. |

## 3. What the 2026 portfolio crowd looks like (to avoid)

Counted across the Muzli grid and the visited sites:

1. **Dark with one hot accent** (orange, neon or purple glow). This is the single most common look.
2. **A portrait photo plus a giant name** in the hero.
3. **Bento grids** of tiles (whole template lines are built on them).
4. **Preloaders and intro sequences**: 2 of the 5 sites visited made the reader wait.
5. **WebGL or 3D heroes** that show a black screen until they've loaded.
6. **Template sameness**: about half of Muzli's list is a product sold to many people.

Our concept avoids all six. Keep it that way: DESIGN.md already bans parallax for its own sake and requires that content is visible without JavaScript, and section 4 below adds a rule against preloaders.

## 4. What hiring advice says (Muzli FAQ and SiteBuilderReport)

- **Establish credibility within seconds:** who you are, what you do, and 3–6 strong projects on the home page. Contact details should be reachable from the home page.
- **Structure case studies as challenge → your contribution → key decisions → measurable outcomes.** Alternate wide process visuals with outcome screens, aim for roughly 800–1,500 words, and **make sure it reads on a phone**, because hiring managers often review on mobile.
- **Show, don't tell:** put the work on the home page, be specific about your stack, and link GitHub.
- **Testimonials** carry a lot of weight. Patrick's site leads with one.

How our concept measures up: credibility within seconds ✅, work on the home page ✅, stack specificity ✅, GitHub ✅, case study structure ✅ except an explicit **Outcomes** section ⚠️, phone reading ✅, **testimonials ❌** (none exist yet), **real product screenshots ❌**.

## 5. Upgrades for our concept, ranked by impact on a recruiter

| # | Upgrade | Inspired by | Why it matters |
| --- | --- | --- | --- |
| U1 | **Two doors in the hero:** “The 60-second version” opens a one-screen brief (role, stack, three proofs, availability, CV download), and “Read the full story” scrolls on | c-na.dev, Muzli FAQ | A recruiter with one minute gets everything at once. Everyone else gets the experience. |
| U2 | **A scroll-filled thesis line:** a full-width statement such as “I turn spreadsheets, email and verbal handoffs into systems people trust” that fills with highlighter, word by word, as you scroll | tomdekoning.work | The site's most memorable typographic moment, and it belongs to our marker metaphor rather than borrowing theirs. |
| U3 | **Real product screens** in each case file and case study, taken from the runnable demos in this repo (leave quote, KPI cockpit, SLA queue) and shown in browser frames that rise into place | nick.design, all case studies | Every strong portfolio shows the product. Ours currently shows none. |
| U4 | **Outcome-first project lines:** the first line under each case title is the result (“Replaced spreadsheets for ~20 people across 5 teams”), then the role | c-na.dev, Muzli case study advice | Recruiters scan for outcomes before anything else. |
| U5 | **CV always one click away:** add “CV ↓” to the reviewer dock, so Highlighter · Notes · CV are always visible | diana.lu | Removes the most common recruiter frustration. |
| U6 | **English / Deutsch switch** for the home page, Work and CV, using the German strings that already exist for the CV | patricktischendorf.de | German recruiters and hiring managers see a candidate who's already meeting them halfway. |
| U7 | **An explicit Outcomes section** in each case study, plus reading time | Muzli FAQ | Completes the challenge → contribution → decisions → outcomes structure. |
| U8 | **Giant edge-to-edge name in the curtain footer** (“Youssef Kharbout”), revealed as the page lifts | Muzli name-as-poster trend | Uses the trend where it does no harm: the hero still leads with value. |
| U9 | **A testimonial slot** in Work and the CV, shown only when a real quote exists (for example from a Hope Center manager) | patricktischendorf.de, SiteBuilderReport | Social proof. **Needs a real quote from Youssef. Never invent one.** |

**Status (1 December 2026):** U1–U8 are built into the concept and recorded in DESIGN.md (the components table, M14 and M15, and the language rules in section 9). U9 waits for a real testimonial from Youssef.

**Deliberately rejected:** preloaders or intro sequences, WebGL or 3D heroes, a dark-plus-accent theme, bento grids, a portrait-led hero and template-style layouts. Each of them either delays the recruiter or makes us look like the crowd.
