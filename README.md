# DT Energy

The DT Energy website. The backend isn't in this repository.

```
apps/
  web/       Website (Next.js), built as plain files that any host can serve
packages/
  shared/    Text in three languages, company details, projects, electricity rates, brand colours, form rules
```

## Run it

Needs Node.js 22 or later.

```
npm install
npm run dev          # http://localhost:3000
```

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run build`     | Builds the website into `apps/web/out`        |
| `npm test`          | Tests the shared rules and the calculators    |
| `npm run lint`      | Checks code style                             |
| `npm run typecheck` | Checks types in every workspace               |

## Change the content

| What                            | Where                                             |
| ------------------------------- | ------------------------------------------------- |
| All text                        | `packages/shared/src/messages/` (`en`, `ta`, `si`) |
| Phone, WhatsApp, email, address | `packages/shared/src/company.ts`                  |
| Projects and customer comments  | `packages/shared/src/projects.ts`                 |
| Electricity rates               | `packages/shared/src/electricity.ts`, see below   |
| Solar system sizes and prices   | `packages/shared/src/solar.ts`, see below         |
| Rooftop solar rates             | `packages/shared/src/solar.ts`, see below         |
| Limits of the solar check       | `packages/shared/src/solar-check.ts`, see below   |
| Images                          | `apps/web/public/images/`                         |

Text that changes in one language must change in all three. The type check fails when one is missing.

## Electricity rates

The electricity regulator (PUCSL) can change what customers pay every three months. Both calculators use the rates in
`packages/shared/src/electricity.ts`, so change them there and publish the website again.

The full backend can take this over. It watches PUCSL's website and sends an email when there is something new. An admin
then enters the new rates on the admin page, under **Rates**, and both calculators use them from their first day. Set
`NEXT_PUBLIC_LIVE_RATES` to `yes` when that backend is online, and keep `electricity.ts` up to date for when the website
can't reach it.

The bill calculator has all 19 billing schemes with a monthly bill. Two parts of PUCSL's decision are left out: the
prices for drivers at EDL's own charging stations, and LECO's prepaid scheme. If PUCSL adds a scheme, it needs a name
and rates in these places:

- The website: `electricity.ts` and `messages/` in `packages/shared/src`, and `apps/web/src/components/scheme-field.tsx`
- The backend: `UnitScheme` or `TimeScheme`, a new database file, and `rates.js` of the admin page

## Suggested solar system

Both calculators suggest a system with `suggestSystem` in `packages/shared/src/solar.ts`: units ÷ days ÷ 4 hours of sun,
rounded up to the next size in `systemSizes`. For 400 units in 30 days that is 3.3 kW, so 5 kW. Above 200 kW it is the
next whole number.

What the system generates is a separate figure: 110 units a month for each kilowatt, taken from the company's own
installations. The income uses PUCSL's rates for the Net Plus scheme, the only one for new customers since
11 September 2026. The rates are valid until 24 February 2027. The solar calculator also shows the cost and the payback
time for every size that has a price in `systemPrices`.

## Solar system check

Customers enter their district, the size of their system, the dates and the units it made in that time. `checkSystem` in
`packages/shared/src/solar-check.ts` compares the units with the company's own levels. They are the same everywhere in
Sri Lanka:

| Units a day for each kW | For 5 kW     | Result                                             |
| ----------------------- | ------------ | -------------------------------------------------- |
| More than 5             | more than 25 | Excellent                                          |
| About 5, so from 4.5    | 22.5 to 25   | Superb                                             |
| About 4, so from 4      | 20 to 22.5   | Normal and good                                    |
| 3 to 4                  | 15 to 20     | Fine, because 3 is the least on a normal sunny day |
| 1 to 3                  | 5 to 15      | The weather decides                                |
| Less than 1             | less than 5  | Needs a check, in any weather                      |

From 1 to 3 units, rain or clouds may be the reason. With half the sunshine of a normal day, half the units are enough,
so 1.5 for each kW. With less than that, the system needs a check. When the weather of those days isn't known yet, or
when the forms service can't be reached, the result says that we can't be sure.

NASA's satellites measure the sunshine, and the forms service asks NASA for it at each check. A day arrives about five
days late. Until then, it counts like the other days that the customer entered. The data is free, also for companies,
under the licence CC BY 4.0. That licence asks for the credit to NASA POWER in the result, so keep it.

NASA measures areas of about 110 km, so its sunshine can differ from the sunshine on one roof. Compared with finer
weather data for 2022, a system that makes 4 units for each kW on normal days gets a wrong "needs a check" for 4 of 100
single days, for 1 of 100 periods of three days, and for no whole month.

The website explains the levels in `solarCheck.method` in the messages, so change them there too.

### Screenshots

Customers can use a screenshot from their inverter app instead of typing. Their own phone or computer reads it with
Tesseract, in `apps/web/src/lib/read-picture.ts`. This costs nothing, and the picture is not sent anywhere. The reader
is about 4.5 MB, so it downloads only when someone chooses a picture. It knows English only.

`packages/shared/src/screenshot.ts` finds the size, the units and the date by their labels, such as "Monthly Yield". The
page shows the part of the picture that each value comes from, so that customers can compare them. The labels are those
of common apps, but they were tested with imitations, not with real screenshots. If an app doesn't work, draw its screen
with letters in `screenshot.test.ts` and add its labels.

## PDF of a bill

The bill calculator's result can be saved as a PDF of one A4 page. The customer's own browser makes it, so the name that
they enter goes nowhere, and nobody keeps a list of the reference numbers. The page is in
`apps/web/src/components/bill-pdf.tsx`. Its header, fonts and QR code are in `pdf-parts.tsx`, ready for other documents.
The words are in `billPdf` in the messages. After a change, check in all three languages that everything still fits on one
page and that a phone can read the QR code: the longer its message, the smaller its squares.

The PDF library is large, so it loads only when someone presses the button. It can't read WebP pictures or WOFF2 fonts,
so the PDF has its own copies of the logo (`logo-white.png`) and the fonts.

## 3D solar house

The top of the front page shows a house with solar panels, an inverter and a battery, drawn in 3D with
[three.js](https://threejs.org). A day and a night take about half a minute. Lines of light show where the power goes:
golden from the panels and the battery, green to the home and the grid. By day, a counter adds up the units of a 5 kW
system. At night, it shows how full the battery still is.

`solarDay` in `packages/shared/src/solar-day.ts` works out the power of every moment, so that a day ends with the
company's 4 units for each kilowatt: 20 in all. The size of the battery (10 units) and what the home uses (about 10 units
a day, 7 of them from the battery) are examples. They are at the top of that file.

Everything is in `apps/web/src/components/solar-house/`:

| File              | What it does                                                                    |
| ----------------- | ------------------------------------------------------------------------------- |
| `solar-hero.tsx`  | The heading, the text and the buttons                                           |
| `solar-house.tsx` | The still picture, the counter, and which devices show the moving picture       |
| `play.ts`         | The day and night, turning with the mouse or a finger, and the sharpness        |
| `scene/`          | The house, the garden, the solar system with its battery, the sky and the light |

Visitors first see a still picture. The 3D code is about 160 KB and loads after the rest of the page. The still picture
stays for people who want less movement or less data, on devices with little memory or no graphics chip, and wherever the
moving picture turns out to be too slow.

The still pictures show the scene at `startHour`, so that nobody sees the change to the moving picture. Make them again
after a change to the scene, with `resize` and `draw` in `scene/scene.ts`:

| Picture in `public/images` | Width and height | Square: size, left, top | `isLarge` |
| -------------------------- | ---------------- | ----------------------- | --------- |
| `solar-house.webp`         | 2652 × 1006      | 680, 1292, 204          | yes       |
| `solar-house-mobile.webp`  | 1008 × 1610      | 700, 154, 210           | no        |

The two with `-sharp` in their names are the same pictures, 1.5 times as large, for sharp screens.

A computer draws finer leaves and more pixels than a phone (`isLarge` and `mostPixels`). When a device can't keep up,
`play.ts` makes the picture less sharp.

## Languages

English pages have plain addresses (`/products`). Tamil and Sinhala pages start with `/ta` and `/si`.
Every page is written in `apps/web/src/app/[lang]/`. The files in `app/(english)/` only repeat them at the plain
addresses, so a new page needs one there too.

## Forms and statistics

The quote and job application forms send to a small service on AWS Lambda, which emails them to the company. The full
backend has the same addresses and can replace it. The website finds the service and the visitor statistics through the
settings in `apps/web/.env.example`. They are read when the site is built, so build it again after a change.

AWS stops the service when nobody uses it for some minutes, and needs about five seconds to start it again. So the
website wakes it with `wakeBackend` when a visitor enters the first field of a form or of the solar system check.

Without the service's address the website shows WhatsApp, phone and email in place of the forms, and the solar system
check leaves the weather to the customer. The texts for that are in `withoutBackend` in the messages. The forms and the
real weather come back by themselves when the site is built with the address.

## Hosting

GitHub Pages shows the website from the `gh-pages` branch of this repository. Everybody can read this repository, so
never add the backend, passwords or customer details here.

A change to the `main` branch goes online by itself after a few minutes, through `.github/workflows/website.yml`. The
file has the website's settings, with the address of the forms service. To bring back an older version, undo the last
commit of `gh-pages`.

`apps/web/public/` has two files that GitHub Pages needs: `CNAME` keeps the domain, and without `.nojekyll` it would
leave out the folder `_next`.
