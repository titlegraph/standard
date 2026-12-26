---
title: Core Architecture
description: How TitleGraph structures creative works, commercial delivery, industry profiles, and social edges on the AT Protocol.
---

TitleGraph is an open collection of **17 AT Protocol Lexicons** (`org.titlegraph.*`) designed to replace fragmented entertainment databases, streaming availability feeds, festival submission silos, and proprietary review platforms with verifiable records stored on Personal Data Servers (PDS).

**[OpenMDb.app](https://openmdb.app)** serves as the flagship public AppView implementation of the TitleGraph specification.

---

## Design Principles

1. **Separate the Art from the Commerce:** A `movie` or `series` record defines _what the creative work is_ (`schema.org/Movie`, `schema.org/TVSeries`), including its synopsis, runtime, credits, artwork, and external identifiers (Wikidata, IMDb, TMDB, EIDR). Commercial availability lives separately in `org.titlegraph.delivery.offer`, `channel`, `broadcast`, and `screening` records.
2. **Sovereign Repository Ownership:** Every participant writes records to **their own PDS repository**:
   - **Streaming Platforms & Distributors** publish `delivery.offer`, `delivery.channel`, and spoke `catalog.*` records in their own repo (and delete expired offers when license windows end).
   - **Filmmakers, Cast & Crew** publish `actor.profile/self`, `catalog.credit` claims, and `social.opportunity` breakdowns in their own repos.
   - **Festivals & Sales Agents** publish `social.collection` (`festival_lineup`, `sales_slate`), `delivery.screening`, and `social.representation` records.
   - **Critics & Audiences** publish `social.review`, personal watchlists (`social.collection/watchlist`), and `app.bsky.feed.post` discussions.
3. **Graph Edges via AT-URIs and External Registry Bridges:** Records link across repositories using standard `at://` URIs (`assetRef`, `seriesRef`, `seasonRef`, `canonicalRef`, `collectionRef`, `subject`) while bridging seamlessly to existing knowledge bases via `org.titlegraph.catalog.core#proprietaryId` (`wikidata`, `imdb`, `tmdb`).

---

## The Four Namespaces at a Glance

| Namespace                   | Purpose                                                                                           | Primary Schemas                                                           |
| :-------------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------ |
| `org.titlegraph.catalog.*`  | Creative works, episodic hierarchies, shared metadata, and contributor credit claims              | `core`, `movie`, `series`, `season`, `episode`, `credit`                  |
| `org.titlegraph.delivery.*` | Streaming availability windows, FAST/Pay-TV linear channels, EPG slots, venues, and screenings    | `offer`, `channel`, `broadcast`, `venue`, `screening`                     |
| `org.titlegraph.social.*`   | Reviews, AT-native blog links, watchlists, festival lineups, sales slates, and casting/crew calls | `review`, `collection`, `collectionItem`, `representation`, `opportunity` |
| `org.titlegraph.actor.*`    | Industry profile, organization classification, reels, submission config, and registry claims      | `profile` (`rkey: "self"`)                                                |

---

## Installing `@titlegraph/lexicons`

Use the official npm package alongside `@atproto/api` for full TypeScript type safety when constructing or validating records:

```bash
npm install @titlegraph/lexicons @atproto/api
```
