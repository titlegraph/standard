---
title: Hub, Spoke & Trust Model
description: How independent streaming services, festivals, and filmmakers publish spoke TitleGraph records that merge cleanly with canonical AppViews like OpenMDb.
---

Because anyone on the AT Protocol can write `org.titlegraph.*` records to their own Personal Data Server (PDS), TitleGraph uses a **Hub-and-Spoke graph topology** paired with AppView trust tiers so open decentralization never devolves into spam or duplicate title pages.

---

## Canonical Records vs. Spoke Overlays

A single film might have:
* A **canonical catalog record** hosted by a public registry repo (such as `@openmdb.app`).
* Multiple **spoke catalog records** published by streaming services, distributors, or the filmmaker on their own PDS repos—carrying localized synopses, custom 16:9 key art, transparent title treatments, HLS trailers, and `org.titlegraph.delivery.offer` availability records.

### How Spoke Records Link to Canonical Titles

When an AppView indexes a spoke `org.titlegraph.catalog.movie` or `org.titlegraph.catalog.series` record, it links that spoke record to the canonical title using either of two mechanisms in `org.titlegraph.catalog.core#metadata`:

1. **Explicit `canonicalRef`:** Set `metadata.canonicalRef` to the canonical `at://` URI of the parent movie or series.
2. **Automatic External ID Resolution (`proprietaryIds`):** Populate `metadata.proprietaryIds` with one or more standard identifiers. Compatible AppViews automatically match spoke records to canonical titles via:
   * `system: "wikidata"` (e.g., `"Q112358467"`)
   * `system: "imdb"` (e.g., `"tt15239678"`)
   * `system: "tmdb"` (e.g., `"693134"`)

```json
{
  "$type": "org.titlegraph.catalog.core#metadata",
  "title": "Example Feature Film",
  "productionStatus": "released",
  "canonicalRef": "at://did:plc:canonicalregistry/org.titlegraph.catalog.movie/3lb6exampletid",
  "proprietaryIds": [
    {
      "$type": "org.titlegraph.catalog.core#proprietaryId",
      "system": "wikidata",
      "id": "Q112358467"
    },
    {
      "$type": "org.titlegraph.catalog.core#proprietaryId",
      "system": "imdb",
      "id": "tt15239678"
    }
  ]
}
```

When a spoke record comes from a **verified / trusted partner** account:
* Any `org.titlegraph.delivery.offer` pointing to *either* the spoke `assetRef` or the canonical `assetRef` surfaces on the unified title page.
* Missing artwork slots (`imagePortrait`, `imageLandscape`, `imageBackground`, `titleTreatment`), `trailerUrl`, and DID-linked `credits` on the spoke record enrich the unified view without creating duplicate search cards.
* Bluesky posts tagged with the spoke's `titlegraphUri` automatically roll up into the canonical title's discussion feed.

---

## Trust & Verification Tiers in AppViews

While all records remain self-sovereign on each user's PDS, AppViews typically apply trust gates when projecting authoritative industry claims onto shared title pages:

* **Streaming Offers (`delivery.offer`):** Displayed on canonical title pages when authored by the project owner or a verified platform/distributor.
* **Festival Official Selection Laurels (`social.collection` with `purpose: "festival_lineup"`):** `social.collectionItem` entries (`sectionLabel`, `awardWon`) project official laurels onto a film's page when the collection owner is a verified festival actor.
* **Bottom-Up Credit Claims (`catalog.credit`):** Anyone can publish a credit claim on their own PDS. Unverified claims appear on the claimant's profile under self-reported credits and enter a moderation queue for the project owner or canonical curators; once accepted (or authored by a verified partner), the contributor's DID is linked into official credits.
* **Casting & Crew Breakdowns (`social.opportunity`):** Surfaced on public project job boards when posted by the project creator or a verified Producer, Director, or Casting Director credited on the project (or parent season/series).

---

## Bridging People & Organizations via Wikidata (`actor.profile`)

Many cast and crew members have historical filmographies in Wikidata (`wd:Q...`) before creating an AT Protocol account.

1. When a person or organization joins AT Protocol, they write `org.titlegraph.actor.profile` at `rkey: "self"` containing their Wikidata Q-ID in `proprietaryIds`:
   ```json
   {
     "$type": "org.titlegraph.actor.profile",
     "actorType": "production_company",
     "creditedName": "Example Pictures",
     "proprietaryIds": [
       {
         "$type": "org.titlegraph.catalog.core#proprietaryId",
         "system": "wikidata",
         "id": "Q1234567"
       }
     ],
     "createdAt": "2026-12-01T00:00:00.000Z"
   }
   ```
2. **Custom-Domain Auto-Verification:** If an organization or talent uses their official custom domain as their AT Protocol handle (e.g., `@examplepictures.com`) and that domain matches the official website property (`wdt:P856`) on their Wikidata entity, AppViews like OpenMDb can verify the account automatically and link their entire historical filmography to their AT Protocol DID.
