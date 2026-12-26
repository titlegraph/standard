# TitleGraph Open Standard

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![AT Protocol](https://img.shields.io/badge/AT_Protocol-Lexicon-6366F1.svg)](https://atproto.com)
[![Documentation](https://img.shields.io/badge/Docs-titlegraph.org-white.svg)](https://titlegraph.org)

**The federated catalog, availability, social, and industry graph standard for film and television on the AT Protocol.**

TitleGraph provides an open, decentralized vocabulary for studios, streaming services, film festivals, sales agents, filmmakers, cast, crew, and audiences to publish and verify media metadata across the AT Protocol network.

For a full production AppView implementation built on TitleGraph, visit **[OpenMDb.app](https://openmdb.app)**.

---

## Namespaces

TitleGraph decouples creative works from commercial distribution, social curation, and industry identity across four namespaces:

### 1. Catalog (`org.titlegraph.catalog.*`)
Canonical and spoke records defining creative works (`schema.org/CreativeWork`) and credits, independent of where or how they are distributed.
* `org.titlegraph.catalog.core` — Shared metadata traits (`#metadata`), localized synopses, inline `#creditItem` definitions, `#proprietaryId` mappings (Wikidata, IMDb, TMDB, EIDR), and `#technicalSpecs`.
* `org.titlegraph.catalog.movie` — Standalone feature and short films (`schema.org/Movie`).
* `org.titlegraph.catalog.series` — Episodic television and web series (`schema.org/TVSeries`).
* `org.titlegraph.catalog.season` — Seasons, parts, volumes, or books (`schema.org/TVSeason`).
* `org.titlegraph.catalog.episode` — Individual episodes (`schema.org/TVEpisode`).
* `org.titlegraph.catalog.credit` — Decentralized, bottom-up cast and crew credit claims stored on the contributor's PDS.

### 2. Delivery (`org.titlegraph.delivery.*`)
Commercial streaming availability, linear channels, broadcast schedules, and theatrical or festival exhibition.
* `org.titlegraph.delivery.offer` — Platform availability windows (`SVOD`, `AVOD`, `TVOD`, `EST`, `FAST`), deep links, territory rules, and pricing.
* `org.titlegraph.delivery.channel` — 24/7 linear streaming or broadcast networks.
* `org.titlegraph.delivery.broadcast` — Scheduled EPG slots on a linear channel.
* `org.titlegraph.delivery.venue` — Physical cinemas and festival exhibition venues.
* `org.titlegraph.delivery.screening` — Festival premieres, market screenings, and theatrical showtimes.

### 3. Social & Industry Graph (`org.titlegraph.social.*`)
Audience curation, long-form criticism, festival selections, sales representation, and project hiring.
* `org.titlegraph.social.review` — Ratings (1–10), written reviews, and linked long-form AT Protocol blog essays (`site.standard.document`, `pub.leaflet.document`, `app.greengale.document`, `com.whtwnd.blog.entry`).
* `org.titlegraph.social.collection` — Personal watchlists (`rkey: "watchlist"`), curated lists, official festival lineups (`festival_lineup`), and market slates (`sales_slate`).
* `org.titlegraph.social.collectionItem` — Links media assets into a collection, including rankings, festival sections, and awards/laurels.
* `org.titlegraph.social.representation` — Talent representation (`subject` = DID) and film/series sales territory representation (`subject` = AT-URI).
* `org.titlegraph.social.opportunity` — Open casting calls and crew breakdowns attached to a TitleGraph project.

### 4. Actor (`org.titlegraph.actor.*`)
* `org.titlegraph.actor.profile` (`key: "literal:self"`) — Industry profile, organization type (`individual`, `agency`, `sales_agent`, `festival`, `production_company`, `distributor`), union affiliations, demo reel, submission guidelines, and external registry links (Wikidata Q-ID, IMDb nm ID).

---

## TypeScript Package (`@titlegraph/lexicons`)

Install the generated TypeScript types and validators:

```bash
npm install @titlegraph/lexicons @atproto/api
```

Rebuild generated TypeScript types after editing any JSON file in `lexicons/`:

```bash
npm run build
```

## Documentation Site (`titlegraph.org`)

The [titlegraph.org](https://titlegraph.org) documentation portal lives in `./site` (built with Astro Starlight) and automatically generates reference pages and static JSON endpoints from `./lexicons` at build time:

```bash
cd site
npm install
npm run dev
```

Pushes to `main` automatically validate the lexicons and deploy the static documentation site to GitHub Pages via `.github/workflows/deploy-pages.yml`.

## License

Copyright 2026 The TitleGraph Project. Licensed under the Apache License, Version 2.0. See [LICENSE](./LICENSE) for details.
