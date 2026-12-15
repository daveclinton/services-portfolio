# Site simplification review

Reviewed on 15 December 2026.

## Follow-up: article component responsiveness

Reviewed each article component in source and server-rendered output. Kept [Ghost Casper's approach](https://github.com/TryGhost/Casper/blob/main/assets/css/screen.css): one reading column, wrapping article text and independently scrolling wide content. Labelled diagrams use their own scroll region, consistent with [W3C's reflow guidance for two-dimensional content](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Existing Tailwind spacing/container tokens, typography, colors and components are reused; no dependencies or design tokens were added.

| Component | Decision / change |
| --- | --- |
| Page column | Retained the existing maximum measure and fluid width; no fixed article width. |
| Site header and menu | Retained shrinking name, fixed touch buttons, viewport-bounded drawer and scrolling menu. |
| Article title, description and metadata | Added long-word wrapping to the header itself; kept the existing small-screen title size. Back link has the existing 44px touch height. |
| Body sections, headings, links and lists | Added wrapping to the prose itself, including long URLs and inline code. Kept visible headings and native section anchors. |
| Code and code titles | Kept code formatting and local horizontal scrolling; explicitly bounded code blocks to the component width. Titles can wrap. |
| Tables | Kept full-width local horizontal scrolling and semantic table markup. |
| Images and captions | Retained responsive image sources, constrained frame widths, automatic height and wrapping captions. |
| Video | Retained the full-width video aspect ratio, lazy loading and descriptive frame title. |
| Model diagrams | Caption and playback controls can wrap. Labelled diagrams retain a readable container-token minimum width inside a named keyboard-scrollable region, without widening the page. |
| Automation flows | Retained fluid SVGs and wrapping test-case controls; every animated flow now offers Pause, including orders and fleet. |
| Optional study units | Disclosure title can shrink and wrap independently of the icons; kept the native disclosure. |
| Embedded assistant | Retained fluid composer, wrapping responses, scrolling code/tables, existing touch targets and sources drawer. No conversation was submitted. |
| Newsletter | Long text wraps in every state, including confirmation. Retained one-question flow, wrapping actions, full-width input and review. No subscription was submitted. |
| Read next | Label and title now form one clickable link; footer text wraps and the return link has the existing touch height. |
| Touch controls | Article body and footer buttons use the existing 44px minimum height/width on coarse pointers. |
| Print | Retained hidden site navigation/footer and the uninterrupted article body. |

All 153 frontend tests, changed-file lint and the production build passed. Parsed all 14 generated article pages: unique anchors, 13 valid next links, eight named keyboard-scrollable diagrams and responsive video classes. Confirmed the new wrapping, diagram minimum-width token and coarse-pointer rules in the compiled CSS. No browser engine was opened; viewport rendering, zoom and touch gestures were not visually tested, so this is not a claim of complete device coverage.

## Follow-up: blog reading

The blog reader now follows [Ghost's continuous article approach](https://ghost.org/changelog/6/): a return link, title, description and reading metadata, followed by visible article text and headings. The existing page column, serif font, article header, prose styles and theme are reused. No new colors, sizing values, design tokens or dependencies were introduced.

Article sections no longer require opening, auto-fold while scrolling, or show portraits, numbers and a fixed reading bar. Named section links and older numeric anchors still work as native links, using the existing header-clearance spacing. An automatically generated Introduction heading is hidden visually; an authored Introduction heading remains visible. Nested optional study material, code, tables, images and interactive widgets are preserved.

The editor's live view and private draft preview use the same continuous reader. Home, bookmarks and experience retain their numbered lists. The blog index still opens articles directly.

Published articles now end with one “Read next” title link to the next older article, following [Ghost's end-of-article post navigation](https://ghost.org/changelog/previous-next-post-links/). This reuses the existing sorted catalogue, title/caption styles and spacing. The oldest article shows no next link; there is no wraparound or self-link. No dependencies, components or design tokens were added.

Read-next validation: all 153 frontend tests, changed-file lint and the production build passed. Parsed all 14 generated article pages and verified 13 valid next-article links, with no self-links and none on the oldest article. No browser was used.

Validation uses the frontend tests, changed-file lint, an offline production-mode build, and checks of all 14 bundled article pages. The browser access host was unavailable, so no screenshot or visual/mobile interaction check is claimed. The page-by-page record below describes the earlier general simplification pass.

The review covers every page component, all generated public routes, and the private desk components and states. The public numbered layout, existing typography, colors, spacing, icons, and components remain the source of truth. No dependencies or design tokens were added.

## What changed

- Portfolio: shorter copy in all 22 home sections and six experience entries, keeping the concrete work, dates, and results.
- Navigation: one entry per destination, including Bookmarks and Newsletter. Ask AI tasks stay in the existing task picker instead of also filling the site menu; the duplicate Ask AI footer action is removed.
- Blog: one click from a title to an article, using the existing numbered row styles. Older /writing addresses redirect to the article, bookmarks, or newsletter page.
- Newsletter: the dedicated page starts at the email question. Embedded invitations still open on a tap. Review, Back, availability checks, retry, and opt-in behavior remain.
- Privacy: shorter explanations and a direct data-request email link. Removed instructions about a checkbox the current Ask AI no longer uses; the text now matches its send-to-consent notice.
- Desk: corrected the newsletter return label, clarified draft preview status, and removed implementation paths from integration feedback.

## References

The public layout retains the text-first numbered approach already used from [37signals](https://37signals.com/). Direct destinations are numbered links using the same existing row styles. The admin keeps its existing [Ghost writing, preview, and delivery sequence](https://ghost.org/help/publishing-content/); this review does not replace that flow or its confirmations.

## Validation and limits

- Production build, TypeScript, and lint on every changed source/test file passed.
- All 149 tests passed, including direct-link rendering, old-address redirects, email-question entry, review/Back behavior, availability failures, and existing editor/send safeguards.
- 88 local URL checks passed: generated HTML routes plus the payment page, private preview loading shell, and admin alias. The missing-page route correctly returns 404.
- The rendered blog links directly to all 15 currently published articles. The newsletter HTML contains its email question immediately, and privacy no longer refers to a consent checkbox.
- Font integrity checks passed. Core font hints remain the two selected subsets; dynamic responses supply them through HTTP Link headers.
- Browser review was authorized, but the browser access host was unavailable. No visual or mobile gesture verification is claimed.
- Private desk behavior was reviewed in source and exercised with the existing component/API test doubles. HTTP checks cover its initial shells, not a signed-in owner session. No subscription, email, payment, publication, deletion, or integration change was submitted.

## Page-by-page record

HTTP results below come from the locally built application, with redirects followed. Repeated components were reviewed once and their generated routes checked individually.

| Page | Review / change | HTTP result |
| --- | --- | --- |
| /_not-found | Kept the existing error page. | 404 |
| /admin/contacts | Reviewed searchable read-only list; retained paging, sorting, and subscription status. | 200 |
| /admin/integrations | Connection feedback describes payment verification; retained key review and disconnect confirmation. | 200 |
| /admin/newsletters | Correct Back to newsletters label; retained preview, testing, recipients, schedule, and send confirmation. | 200 |
| /admin/posts | Reviewed lists, editor, preview, autosave, publication, and deletion; retained safeguards. | 200 |
| /admin/signin | Kept single GitHub sign-in action and retry states. | 200 |
| /ask-ai | Simpler shared navigation; retained existing task picker, project questions, sources, and consent. | 200 |
| /blog | Numbered titles link directly to articles; bookmarks and subscription have direct links. | 200 |
| /blog/feigned-ignorance-or-playing-dumb | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/if-i-were-a-software-intern-today | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/marge-vs-the-monorail | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/moving-my-portfolio-backend-to-go | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/understanding-ai-models | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/voice-ai-is-learning-when-to-speak | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/what-does-an-ai-engineer-actually-build | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/what-makes-a-product-demo-work | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/what-people-mean-by-the-ai-bubble | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/whats-for-dinner | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/when-a-customer-becomes-a-score | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/when-ai-can-build-the-app | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/when-is-paperwork-worth-a-startup | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/who-will-run-all-these-tiny-apps | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /blog/why-i-keep-watching-game-of-thrones | Reviewed article frame; preserved article content, section navigation, and signup. | 200 |
| /bookmarks | Shorter archive introduction; retained picks and complete archive. | 200 |
| /bookmarks/ai | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/back-end | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/business | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/design | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/everything-else | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/front-end | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/fundamentals | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/jobs | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/security | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /bookmarks/start-here | Shorter archive introduction; retained picks and complete archive. | 200 |
| /bookmarks/technical-writing | Reviewed topic content, source links, picks, and Show all; retained existing disclosure. | 200 |
| /element-pay | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /experience | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/givesuite | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/mika | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/paperspace | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/studio1hq | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/tai-ora | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /experience/untapped-global | Shorter role descriptions and highlights; retained dates, companies, metrics, and links. | 200 |
| /givesuite | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /icad | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| / | Shorter introduction and all 22 portfolio sections; clearer experience and email links. | 200 |
| /mika | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /mika-ai | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /mika-records | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /mobile-apps | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /my-ai | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /paperspace | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /paperspace-developers | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /privacy | Shorter policy text; consent instructions match sending; direct email for data requests. | 200 |
| /problems | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /products | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /rates | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /recovery | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /releases | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /start-here | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /studio1hq | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /subscribe | Starts at the email question; preserves availability, Back, review, consent, and confirmation. | 200 |
| /subscribe/confirmed | Kept the result and single Back to reading link. | 200 |
| /tai-ora | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /untapped-data | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /untapped-global | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /untapped-kyc | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /work-with-me | Shorter portfolio section copy and headings; preserved shared address and numbered interaction. | 200 |
| /writing/bookmarks | Older shared address redirects directly to its current destination. | 200 → /bookmarks |
| /writing/feigned-ignorance-or-playing-dumb | Older shared address redirects directly to its current destination. | 200 → /blog/feigned-ignorance-or-playing-dumb |
| /writing/follow-along | Older shared address redirects directly to its current destination. | 200 → /subscribe |
| /writing/if-i-were-a-software-intern-today | Older shared address redirects directly to its current destination. | 200 → /blog/if-i-were-a-software-intern-today |
| /writing/marge-vs-the-monorail | Older shared address redirects directly to its current destination. | 200 → /blog/marge-vs-the-monorail |
| /writing/moving-my-portfolio-backend-to-go | Older shared address redirects directly to its current destination. | 200 → /blog/moving-my-portfolio-backend-to-go |
| /writing/understanding-ai-models | Older shared address redirects directly to its current destination. | 200 → /blog/understanding-ai-models |
| /writing/voice-ai-is-learning-when-to-speak | Older shared address redirects directly to its current destination. | 200 → /blog/voice-ai-is-learning-when-to-speak |
| /writing/what-does-an-ai-engineer-actually-build | Older shared address redirects directly to its current destination. | 200 → /blog/what-does-an-ai-engineer-actually-build |
| /writing/what-makes-a-product-demo-work | Older shared address redirects directly to its current destination. | 200 → /blog/what-makes-a-product-demo-work |
| /writing/what-people-mean-by-the-ai-bubble | Older shared address redirects directly to its current destination. | 200 → /blog/what-people-mean-by-the-ai-bubble |
| /writing/whats-for-dinner | Older shared address redirects directly to its current destination. | 200 → /blog/whats-for-dinner |
| /writing/when-a-customer-becomes-a-score | Older shared address redirects directly to its current destination. | 200 → /blog/when-a-customer-becomes-a-score |
| /writing/when-ai-can-build-the-app | Older shared address redirects directly to its current destination. | 200 → /blog/when-ai-can-build-the-app |
| /writing/when-is-paperwork-worth-a-startup | Older shared address redirects directly to its current destination. | 200 → /blog/when-is-paperwork-worth-a-startup |
| /writing/who-will-run-all-these-tiny-apps | Older shared address redirects directly to its current destination. | 200 → /blog/who-will-run-all-these-tiny-apps |
| /writing/why-i-keep-watching-game-of-thrones | Older shared address redirects directly to its current destination. | 200 → /blog/why-i-keep-watching-game-of-thrones |
| /paid | Kept verified, pending, and unavailable receipt states, reference, and contact links. | 200 |
| /admin/writing | Kept existing redirect to Posts. | 200 → /admin/posts |
| /p/00000000-0000-0000-0000-000000000001 | Preview banner distinguishes published version, unpublished changes, and unpublished draft; loading makes no publication claim. | 200 |
