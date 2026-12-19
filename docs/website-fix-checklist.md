# turtledovelabs.com fix checklist

From a review of www.turtledovelabs.com on Dec 19, 2026. Tick a box when the fix is live.

Effort: S = small, M = medium, L = large.

## P1: fix first

| Done | Fix | Problem found | Area | Effort |
| :---: | --- | --- | --- | :---: |
| [ ] | Name the founders and team, with their backgrounds and LinkedIn links | No named people anywhere. "Shaped by University of Waterloo alumni" is the only trust signal for buyers asked to put AI inside their systems | Trust | M |
| [ ] | Add at least one real pilot, reference customer or design partner | Every example is labelled "illustrative, not case studies", so there is no proof that the method has been delivered | Trust | L |
| [ ] | Show company details: legal name, city or address, phone | Only an email address is given | Trust | S |
| [ ] | Replace email-only buttons with a booking form or calendar link | Every call to action is a mailto: link, which often fails on work computers using webmail | Conversion | M |
| [ ] | Say where the CA$69–249 marketplace agents run, and square it with "No calls to third-party AI APIs" | The homepage promises everything runs in the client's environment; the low-cost subscriptions never say where they run | Positioning | M |
| [ ] | Separate the small-business marketplace from the enterprise offer (own landing page or clear label) | Enterprise air-gapped builds and CA$69/month agents sit side by side and confuse both audiences | Positioning | M |
| [ ] | Explain the Plus tier's "after-hours call and text handling", or add a matching blueprint | No blueprint describes call or text handling | Positioning | S |
| [ ] | Publish a privacy policy and terms of service, linked from the footer | Prices for subscriptions sold in Canada are shown with no terms or privacy policy (PIPEDA) | Legal | M |
| [ ] | Replace the 404 page with a branded one that returns HTTP 404 | Missing pages show the developer text "Did you forget to add the page to the router?" and return 200 | Technical | S |
| [ ] | Fix sideways scrolling on the marketplace on phones | Blueprint cards are 463 px wide on a 390 px screen | Mobile | S |
| [ ] | Remove `maximum-scale=1` from the viewport tag | Pinch-to-zoom is turned off, an accessibility failure (WCAG 1.4.4) | Accessibility | S |

## P2: fix next

| Done | Fix | Problem found | Area | Effort |
| :---: | --- | --- | --- | :---: |
| [ ] | Replace the logo PNG with the SVG from `turtledovelabs-logo/` and drop the white box | The logo is a 1 MB PNG shown at about 52 px and is hard to read | Performance | S |
| [ ] | Compress section images to WebP or AVIF and lazy-load those below the fold | Each section image is about 250 KB | Performance | S |
| [ ] | Give /architecture the full menu, footer and a booking button | The page has only a BACK link: a dead end | Navigation | S |
| [ ] | Tone down inflated wording to match "measured, not promised" | "Surgical accuracy", "Continuous pre-training", "Domain-specific RLHF" and the "autonomous mode active_" animation clash with the careful tone | Copy | S |
| [ ] | Fill the empty spec tiles with real content, or remove them | Tiles read Parameters: "Fit to task", Context Window: "Pilot-validated" and say nothing | Copy | S |
| [ ] | Fix the sector button text | Buttons read "DISCUSS A AGRICULTURE PILOT": wrong article and the sector name cut short | Copy | S |
| [ ] | Rename the IMPACT menu item, e.g. to "Market context" | It jumps to industry statistics, not the company's own impact | Navigation | S |
| [ ] | Add a link preview image (og:image) | The site asks for a large preview card but supplies no image | SEO | S |
| [ ] | Give /architecture its own title and description | It reuses the homepage title | SEO | S |
| [ ] | Add canonical tags and Organization structured data (JSON-LD) | Neither is present on any page | SEO | S |

## P3: when time allows

| Done | Fix | Problem found | Area | Effort |
| :---: | --- | --- | --- | :---: |
| [ ] | Prerender pages so their HTML holds the content without JavaScript | Each page's HTML is an empty root until JavaScript runs | SEO | L |
| [ ] | Add alt text to the homepage logo image | One image has no alt text | Accessibility | S |
| [ ] | Fill or merge the "Analysis" workflow type | It holds a single blueprint | Content | S |
