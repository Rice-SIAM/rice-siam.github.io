# Editing this website

Ordinary updates are YAML and Markdown. You do not need to edit Astro components for officers, events, opportunities, partners, or page copy.

This is still an Astro site. Markdown files are documents that Astro turns into pages.

## First week

1. Clone the repository and follow the local development steps in the README.
2. Open http://localhost:4321/ and skim the public pages.
3. Update `src/data/officers.yaml` for the new term. Move the previous slate into `src/data/officers-history.yaml`.
4. Set `draft: true` on events that should not appear, or leave past events in place so they stay under Past events.
5. Confirm `contactEmail` in `src/data/site.yaml`.
6. Do not publish emails, photos, or social accounts without permission.

## What to edit

| Task                                       | Where                                                                         |
| ------------------------------------------ | ----------------------------------------------------------------------------- |
| Officers                                   | `src/data/officers.yaml` (current), `src/data/officers-history.yaml` (past)   |
| Events                                     | `src/content/events/` (one Markdown file per event)                           |
| Conferences                                | `src/content/conferences/` (workshops and meetings the chapter does not host) |
| Opportunities                              | `src/content/opportunities/` (one Markdown file per opening)                  |
| Homepage hero, tagline, contact email, SEO | `src/data/site.yaml`                                                          |
| About copy                                 | `src/pages/about.md`                                                          |
| Get involved copy                          | `src/pages/get-involved.md`                                                   |
| Navigation labels or order                 | `src/data/navigation.yaml`                                                    |
| Partners                                   | `src/data/partners.yaml`                                                      |
| Social links                               | `src/data/social.yaml`                                                        |
| Newsletter flyer and email                 | `src/data/newsletter.yaml`                                                    |
| Newsletter cadence and programming ideas   | [NEWSLETTER.md](./NEWSLETTER.md)                                              |

Leave a field out until the value is confirmed. Do not invent contact details, membership requirements, sponsorships, officer personal information, or job facts.

The public contact address is `contactEmail` in `site.yaml`. It appears on `/contact`. An `email` on an officer record appears on `/leadership`; omit it unless that person wants it public.

## Site identity

`src/data/site.yaml` fields:

| Field                           | Where it appears                        |
| ------------------------------- | --------------------------------------- |
| `name`                          | Homepage title and footer copyright     |
| `header.title`                  | Text beside the Rice mark in the header |
| `homepage.hero`                 | Homepage intro paragraph                |
| `homepage.about`                | Homepage about sentence                 |
| `tagline`                       | Footer                                  |
| `contactEmail`                  | Contact page                            |
| `seo.title` / `seo.description` | Search and social previews              |

## Page copy

About, Get involved, and the accessibility statement are Markdown files in `src/pages/`. Leave the block between the first two `---` lines unless you are renaming the page. Edit the headings and paragraphs below that block. Links use `[visible text](/path)`.

## Officers

```yaml
- name: Example Name
  role: Treasurer
  term: 2026–2027
  email: example@rice.edu
  photo: /images/officers/example.jpg
  photoAlt: Example Name standing outdoors on campus.
  order: 4
```

- `name` and `order` are the most important fields.
- Add `role` when the public title is confirmed. Officers can appear without a title until then.
- If you add a `photo`, also add `photoAlt`. Put photos in `public/images/officers/`.

Homepage leadership and the Current officers section on `/leadership` read this same file.

Past slates belong in `src/data/officers-history.yaml`, grouped by academic year. `/leadership` lists them under Past officers and those years under On this page. Do not put past terms in `officers.yaml`, and do not add emails or photos to the history file.

```yaml
- term: 2025–2026
  officers:
    - name: Example Name
      role: Treasurer
```

- Use one block per academic year. If someone served two years, list them in both years.
- List officers in typical rank order inside each year.
- Leave a year out until that slate is confirmed. Do not invent names or titles.

## Events

Create one Markdown file per event in `src/content/events/`. Name it like `2026-09-18-welcome-meeting.md`. Keep events as separate files so long abstracts stay readable; do not merge them into one YAML list.

```md
---
title: SIAM Welcome Meeting
start: 2026-09-18T18:00:00-05:00
end: 2026-09-18T19:00:00-05:00
location: Duncan Hall 1075
summary: Opening meeting for the academic year.
registrationUrl: https://example.com/register
image: /images/events/welcome.jpg
imageAlt: Students talking before a chapter meeting.
featured: true
draft: false
---

Optional longer description goes here.
```

- `title`, `start`, and `summary` are required.
- Title a chapter social `SIAM` plus the event name: `SIAM Pub Night`, `SIAM Game Night`, `SIAM Sports Night`, `SIAM Spring BBQ`. Leave `Rice` off the title; the header already carries the Rice mark. A talk, panel, or workshop keeps its own title, such as `Proof Workshop` or `The Art of Giving Great Talks`.
- Name a sponsor in the summary and body. On a Shell-sponsored event, also set `sponsor: shell` so the flyer footer shows `Sponsored by` and the Shell pecten (`public/images/flyer/logo-shell-pecten.svg`) beside the SIAM wordmark.
- Use ISO dates with an offset such as `-05:00` or `-06:00` so GitHub Actions does not shift the clock. When the time is unknown or the source times conflict, use a date-only value such as `2026-10-15` and set `allDay: true` so no clock time is shown.
- `draft: true` keeps an event off the public site, including its detail page.
- After the listing ends, the next site rebuild moves it to Past events, grouped by academic year (August–July, same span as officer terms). A timed event stays through its end, or through its start when `end` is omitted. An all-day event stays through the end of its last day. It is still listed at that exact instant. Leave the file unless you want it gone. Do not move past events into a YAML list. The events page lists Past events and those years under On this page. Past rows use the same date block as upcoming events, without the summary; the write-up stays on the event page.
- Rewrite historical copy as a record of what happened. Keep speakers, co-sponsors, and lasting facts. Drop RSVP language, parking notes, COVID rules, and “hope to see you.”
- Omit `registrationUrl` on past events. Registration, flyers, and add-to-calendar links are also hidden automatically after an event ends.
- Upcoming events are published as `/calendar.ics`. Visitors subscribe from `/events`. Google Calendar, Apple Calendar, and Outlook refresh that file on their own schedule; Google is often a day behind. If `end` is omitted on a timed event, the calendar file uses a 90-minute duration. That duration does not keep the event on the upcoming list.
- Name campus places the same way each time. Pub nights: `Valhalla, under Keck Hall`. Outdoor gatherings next to the pub: `Graduate Commons, outside Valhalla`.
- Renaming the file changes the public URL `/events/<filename-without-extension>` and the calendar event id subscribers use.
- `featured: true` prefers an upcoming event on the homepage. Do not feature a past event.
- If you add an `image`, also add `imageAlt`. Event images belong in `public/images/events/`.
- Flyer scenes and icons live in `public/images/flyer/`. They are not event photos. The official Rice owl in `public/images/branding/rice/` is the faint mark on a flyer.
- `decor: games` places `owl-playing.png` with `die.png`, `card-heart.png`, `joystick.png`, `pizza-slice.png`, and `cookie.png`. `decor: grill` places `owl-grill.png`. `decor: sports` places `owl-basketball.png`. Those three owls are one character. Omit `decor` for other events.
- A broken event file fails the build on purpose.
- Do not add department colloquia or weekly seminars as event files unless the chapter hosted or co-sponsored that session. CMOR graduate seminars are open only to CMOR department members; do not list them as chapter events or link that calendar from public pages, even when SIAM elections or resources appear on that agenda. Colloquia and NASC seminars may be linked as related series.

If nothing is published, the events page shows a short empty state. Years with no files are omitted from Past events.

## Conferences

Create one Markdown file per listing in `src/content/conferences/`. Name it like `2026-10-02-rtg-nasc-annual-workshop.md`. These are workshops and meetings the chapter does not host. Do not put them in `src/content/events/`.

```md
---
title: Example SIAM conference
organizer: SIAM
kind: conference
start: 2027-02-22
end: 2027-02-26
location: Pittsburgh, PA
url: https://www.siam.org/conferences-events/
summary: One-line description of the meeting.
draft: false
---
```

- `title`, `organizer`, `kind`, `start`, `url`, and `summary` are required.
- `kind` is `workshop` or `conference`.
- Use date-only `start` and `end`. Omit `end` when only one day is confirmed.
- Omit `location` until the city or venue is confirmed.
- Link the organizer’s page. Do not copy the full call for papers into this repository.
- After the meeting ends, the next rebuild drops it from Upcoming. A date-only meeting stays through the end of its last day. Leave the file.
- The conferences page and the newsletter both read this collection. Keep `summary` to one sentence about the meeting. Add another date only while it is still ahead and changes whether someone should look, such as a talk or abstract deadline. Leave registration prices, hotel blocks, and past dates off the summary. Do not add a Markdown body under the frontmatter for listing copy.
- List structured conferences and workshops (program, submitted talks, or plenaries). Omit informal rotating meetings unless they are at Rice or nearby.

## Opportunities

Create one Markdown file per opening in `src/content/opportunities/`. Name it like `2026-example-internship.md`. Link to the employer’s posting. Do not copy the employer’s full description onto this site.

```md
---
title: Example internship
organization: Example Lab
type: internship
level: graduate
location: Houston, TX
audience: PhD students
url: https://example.com/posting
summary: Summer research internship in applied mathematics.
deadline: 2026-11-01
draft: false
---
```

- `title`, `organization`, `type`, `url`, and `summary` are required. Quote `url` if it contains `&`.
- Link the employer’s careers posting. Prefer the organization’s own careers site (for example `llnl.gov` or `jobs.exxonmobil.com`). Do not use aggregators, recruiter trackers, or share links with tracking tokens when a public posting URL exists.
- `type` must be `internship`, `postdoc`, `fellowship`, or `job`.
- Use `postdoc` for postdoctoral research positions. Use `fellowship` for awards and funded programs, including those limited to postdocs or early career researchers. Put who can apply in `audience`.
- Internships also need `level`: `undergraduate`, `graduate`, or `both`. Each listing appears in one internship section. Use `both` when the posting is open to undergraduate and graduate students. On `/opportunities` the internship sections are graduate, then undergraduate and graduate, then undergraduate.
- `summary` is required on every file. The opportunities page lists the title, organization, location, and “Apply by …” when `deadline` is set, then links to the posting. Set `showSummary: true` and print `summary` when that line leaves out who may apply, the subject, or a date caveat. Write one short sentence, in this order, and skip a part the title or the apply-by line already states: who may apply; the fields, topic, or placement terms the posting names; then the date caveat. Do not repeat the title. If the title already names both the subject and who may apply, and the posting adds no narrower field, placement note, or date caveat, leave `showSummary` off. Keep a longer eligibility note in `audience`. That field is not printed.
- Add a date caveat when the apply-by line would be wrong or incomplete: letters due on another day, deadlines that differ by field, an opening date, a rolling close, a clock time and time zone, or a priority or full-consideration date after which applications stay open. Full consideration, priority, and “until filled” are not a `deadline`.
- Do not print pay, housing, travel, award length, legal boilerplate, or the employer’s about text. Do not infer a field the posting does not name. Set `location` only when the program is limited to that place.
- A title such as “PhD internships and co-ops” does not name the field, so the sentence has to: “Includes applied and computational mathematics among other STEM fields. The assignment depends on placement.” “Summer Research Intern” does not say who may apply, so the sentence starts with that: “For bachelor’s and master’s students, on numerical methods and scientific computing.” The matching predoctoral card starts “For current Ph.D. students.”
- The card must match the linked posting. Check the link again when a listing is updated. If the page has changed, change the card. Do not keep a date or detail from when the file was first added if the page no longer says it.
- Set `deadline` only when that page states a close date. It is shown as “Apply by …”. If the page does not state one, leave `deadline` off. Do not fill a date in from memory, an old copy, an aggregator, or a different announcement.
- Either `deadline` or `removeAfter` is required so the listing does not stay up indefinitely. Use `removeAfter` when the linked page has no close date. That field is not shown and is not the employer’s deadline.
- After that date passes, the next site rebuild removes the listing from the public page. A date-only deadline stays up through that day. Leave the file unless you want it gone.
- The site does not scrape employer pages to detect closed postings. A live URL can still point to a closed job. If the posting is gone, or the page says it is no longer accepting applications, set `draft: true`. Do not add a different opening in its place.
- `draft: true` keeps an opening off the public site.
- Do not add employer logos.
- The opportunities page already links to SIAM, Rice CCD, GPS Fellowship Coaching, and a few public internship lists. Do not copy those tables into this repository. If a listing on those lists is a good fit, add one Markdown file that links to the employer’s posting.
- Empty type sections are omitted. If no openings are listed, the page says so and still shows other places to look.

## Newsletter

The printable flyer is `/newsletter`. The paste-ready email is `/newsletter/email`. Neither is in the header. Officer cadence, sparse events, and programming ideas are in [NEWSLETTER.md](./NEWSLETTER.md).

Edit `src/data/newsletter.yaml` for the issue number, month, greeting, featured blurb, and notes. Upcoming events, internships, jobs, fellowships, and conferences are pulled from the site collections as of `asOf`. Set `opportunityUntil` when an issue should only include apply-by dates on or before that day. Related workshops and SIAM meetings belong in `src/content/conferences/` unless the chapter hosted them. To feature a dated chapter event, set `featured.eventId` to the event’s collection id. Do not invent dated events in that file. When a date is known, add an event Markdown file even if time and location are still omitted.

To make the PDF (do not use the browser Print dialog; it drops the layout):

```bash
npm run newsletter:pdf
```

That rebuilds the site and writes `out/rice-siam-newsletter-<id>.pdf` plus a matching `.png`. That folder is not committed. Links in the PDF go to the public site. How to send the issue is in [NEWSLETTER.md](./NEWSLETTER.md).

## Partners and social links

Add a partner only when the relationship is confirmed. Put logos in `public/images/partners/` and include `logoAlt`. Partners appear on `/about`, not the homepage. Hide the section when the list is empty.

Add a social link only when the account exists. Do not add unused placeholder profiles.

## Navigation

`src/data/navigation.yaml` controls the header, footer, and sitemap titles. Keep the menu one level unless a dropdown is truly needed. Adding a link does not create a page; the page file must already exist.

## What not to edit for ordinary updates

Leave `src/components/`, `src/layouts/`, `astro.config.mjs`, GitHub Actions, and `package.json` to someone who knows Astro.

`src/data/brand-colors.yaml` is a reference list of official Rice and SIAM colors. Changing it does not restyle the site.

`public/images/branding/` holds the Rice and SIAM marks the site displays. See [BRANDING.md](./BRANDING.md) before using a file.

Keep skip links, headings, keyboard access, alt text, and contrast intact. See [ACCESSIBILITY.md](./ACCESSIBILITY.md). Domain and Pages settings are in [DEPLOYMENT.md](./DEPLOYMENT.md).

Do not treat [ACCESSIBLE-ASTRO-STARTER.md](./ACCESSIBLE-ASTRO-STARTER.md) as a guide to this chapter site. It is kept for license attribution.

## If something breaks

A malformed YAML, event Markdown, or opportunity Markdown file can fail `npm run build`. Fix the file rather than bypassing the check.
