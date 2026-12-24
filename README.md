# Sufret Beirut · سُفرة بيروت

A private design preview for the restaurant at Zaitunay Bay, Beirut. English, mobile first. The implementation uses the Next.js App Router, TypeScript, Tailwind CSS and static export. There is no backend, database, analytics, ordering, login or payment flow.

## Run the project

Use Node.js 22.20+ or 24 with npm. In PowerShell, Terminal or Command Prompt, open this directory and run

```sh
npm ci
npm run dev
```

Open http://localhost:3000/ for the site and http://localhost:3000/menu/ for the QR destination. The visit page is http://localhost:3000/visit/. Do not open index.html by double-clicking it. The export uses root-relative URLs.

To produce and check a static build, stop the development server first.

```sh
npm run build
npm run check
npx playwright install chromium
npm test
npm start
```

The production preview runs at http://localhost:3000/. To serve elsewhere, deploy the contents of out/ at the root of an HTTPS host that serves directory index files. Set NEXT_PUBLIC_SITE_URL to the approved origin without a trailing slash before building. Without that variable the JSON-LD and sharing URLs point to the owner-only preview. No API keys or environment variables are needed to run locally.

## Design and interaction

- The opening sequence lasts 1.6 seconds on the first homepage visit per tab session. It uses the real logo, cream background and original responsive line drawing. Direct menu and visit loads skip it. Reduced motion, disabled session storage and hash links also skip it. A tap, scroll or keypress ends it immediately. To see it again use a fresh private tab.
- The original composition is in scripts/harbour.cjs. Run `node scripts/harbour.cjs` from the root to regenerate the two shoreline SVGs and moving paths in data/harbour.json. The ink, sailboats, birds and sun are vector art. The illustration is decorative, not a geographic map.
- The map needs internet access. The directions link uses the supplied coordinates independently. Reserve starts a phone call. Only the header links to Instagram.
- The two local Latin type families are Inter and Fraunces. The public/fonts directory includes both OFL licenses. The Arabic signature in the image belongs to the supplied artwork.
- App copy and base direction start in lib/site.ts. Use a translated dictionary and approved item strings before enabling Arabic. Direction follows locale, spacing is mostly logical, currency and telephone numbers keep LTR order, and the harbour retains its orientation.
- Search is case-insensitive within the selected group and includes ingredients. It also counts matches in the other groups and links to them. Currency preference persists for the tab. A sticky bar holds a tab for every section, in menu order, and follows vertical scrolling. All sections opens an overview grouped under plain headings (lib/menu.ts), where guests can also switch between Food, Drinks and Tobacco. A section missing from those headings appears under More. A tap glides to the section in 360 ms at any distance (app/menu/glide.ts). A second tap within 600 ms skips the travel and fades in, scrolling or typing stops the glide, and reduced motion turns it off. Arrows beside the tabs serve mouse users. Jumps replace the address, so Back leaves the menu, and a link to any section or dish opens the right group. On the Food tab the breakfast shortcut appears from 06:00 to 11:59 in Asia/Beirut. This is a navigation choice, not a breakfast service cutoff.
- Tests load the built export directly in Chromium through Playwright. They compare names, prices, descriptions and allergen tags with the JSON, check all ten filter choices, search, empty results, morning timing, anchors, motion preferences, keyboard dismissal, metadata item totals and viewport overflow. They do not contact Google Maps, Instagram or telephone services.

## Menu editing

The sole item source is data/menu.json from the supplied kit. It contains 141 records in 27 sections, including dishes that appear in multiple sections. Never merge by name. The exchange rate is read from the single exchange_rate field there. Edit the file and rebuild the export. No request is sent to the original menu at runtime. lib/menu.ts formats display case and currency. Structured data comes from the same source in components/Schema.tsx.

The five proposed highlights in app/page.tsx reference section and item positions. Check these references and the breakfast section reference after reordering the JSON. Optional item images can be enabled by adding an approved local path as the image property on the relevant menu record. Unset paths create no image area. Labels come exclusively from the listed allergens. Exclusions only hide entries with matching tags and cannot establish that an item is safe.

## TODO before public launch

- [ ] Obtain written approval for the photos, logo, text, menu and brand use. The supplied 541px watermarked reference photograph is for private review only. Replace it with the original licensed mezze spread, update dimensions and alt text, and remove the reference file from public/photos. Keep both restaurant names visible if the new photo has no signature.
- [ ] Request the original SVG or transparent high-resolution logo. Replace the 320px Instagram image used for the intro, icon, Open Graph and footer. Confirm the colors and fonts. Obtain original dish images or videos if the owner wants them. No substitute food imagery is included.
- [ ] Obtain the official story, approval for the proposed headline and closing line, and sign-off for the five featured dishes. Do not reuse social bio copy without permission.
- [ ] Request Arabic translations for navigation, page copy, metadata, dish names, ingredients and allergen labels. Complete the Arabic dictionary, localize remaining English UI strings, check the Arabic font choice with the owner and test the full Arabic layout and assistive technology. No translated dish names have been invented.
- [ ] Request a complete ingredient and allergen audit. There are 70 empty descriptions and 69 empty allergen lists. Examples for review include Strawberry ice cream, Moccha, Hot chocolate, Iced coffee, the Avocado and Mango peach drinks, eggs in Chocolate custard, and tahini in the hummus fattehs.
- [ ] Have the kitchen confirm the eleven items tagged from their printed text (see Allergen filters), cross-contact in fryers and on grills, and any gluten in sausages or dressings.
- [ ] Confirm the Manakish Muhammara ingredients and beverage grouping. The notes mention a spelling discrepancy, but the JSON uses MILKSHAKE. Keep the JSON authoritative until an updated file is approved. Verify the breakfast tray offer, exchange rate, prices, age notices and actual breakfast hours.
- [ ] Verify daily hours, the pin and the supplied reservation number ending in 184 given the different number in one reel. The bay operator's phone number is excluded. Only enable WhatsApp if the owner confirms that the restaurant accepts it.
- [ ] Confirm production domain and QR target, update the site origin, check the live map, telephone links, sharing card and performance on actual mobile hardware and hosting. Repeat accessibility, SEO and Lighthouse checks after replacing media.

## Allergen filters

Avoid gluten is the same setting as the Gluten box in the Allergens dialog, and combines with the other allergens and with search. The filters do not apply to Tobacco. While any allergen is excluded, items with an empty allergen list stay visible but say that no allergens are recorded. Plain water is exempt.

Eleven items in data/menu.json carry tags that the captured menu lacked. Each was added because the printed name or description names the allergen, or because the drink is defined by it.

- Fried cauliflower with tahini and Shakshouka: Milk (butter)
- Mhalabia: Nuts, Milk
- Lebanese breakfast tray: Eggs, Milk, Sesame Seeds, Gluten
- Cafe latte, Cappuccino, Strawberry milkshake, Chocolate milkshake: Milk
- Almaza, Almaza light, Laziza: Gluten (barley)

## Static delivery

The development server uses the normal Next.js React runtime. The build renders the same three routes through Next.js, then scripts/light-export.mjs removes redundant router scripts and serialized React data from the exported documents. Home and Visit work with native links and the small inline startup script. The Menu page alone hydrates its controls, using the same React-compatible TypeScript component bundled with esbuild and Preact compatibility mode. The script is placed inside the page, because Vercel does not publish files added after the Next build. This keeps scrolling and filtering local to the phone. No menu data is read from the network.

Use the package build command so the static optimization runs. Run the Playwright suite again after framework upgrades or adding any new interactive components. The optimizer deliberately checks the generated HTML structure. If Home or Visit gains a client component, exclude that route from the optimizer or add its hydration explicitly. To use the default React export without the optimization step, run `npx next build --webpack` and test again.
