---
title: Reviews, Collections & Industry Workflows
description: Writing compatible org.titlegraph.social.* and org.titlegraph.actor.profile records for reviews, AT Protocol blogs, watchlists, festival lineups, and casting calls.
---

Beyond core catalog metadata and streaming offers, TitleGraph provides standardized schemas for audience criticism, long-form AT Protocol publishing, festival selections, sales representation, and project hiring.

---

## 1. Reviews & Linked AT Protocol Blog Essays (`social.review`)

`org.titlegraph.social.review` supports both concise 1–10 ratings (mapping cleanly to 5 stars with half-star precision) and full-length critical essays hosted on AT Protocol publishing lexicons such as **Standard.site** (`site.standard.document`), **Leaflet** (`pub.leaflet.document`), **GreenGale** (`app.greengale.document`), and **WhiteWind** (`com.whtwnd.blog.entry`).

* Set `bskyPostUri` when the review or blog essay has an accompanying Bluesky discussion post (for example, from `site.standard.document#bskyPostRef`).
* Set `containsSpoilers: true` whenever plot spoilers are present so AppViews can shield the body text behind a spoiler toggle.

```ts
import { Agent } from '@atproto/api';
import { TID } from '@atproto/common-web';

export async function publishLongformLinkedReview(agent: Agent, repoDid: string) {
  const nowIso = new Date().toISOString();

  return agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.social.review',
    rkey: TID.nextStr(),
    record: {
      $type: 'org.titlegraph.social.review',
      subject: 'at://did:plc:openmdb/org.titlegraph.catalog.movie/3lb6exampletid',
      rating: 9, // 1..10 integer (9 = 4.5 stars)
      headline: 'Sound Design as Architecture in Glass Harbor',
      text: 'An examination of how low-frequency hydrophone recordings replace traditional score cues throughout the second act...',
      documentRef: `at://${repoDid}/site.standard.document/3lb7essaytid`,
      externalUrl: 'https://critic.example.com/posts/glass-harbor-sound',
      publicationName: 'Standard.site',
      bskyPostUri: `at://${repoDid}/app.bsky.feed.post/3lb7posttid`,
      containsSpoilers: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  });
}
```

---

## 2. Watchlists, Lists, Festival Lineups & Sales Slates (`social.collection`)

`org.titlegraph.social.collection` (`key: "any"`) and `org.titlegraph.social.collectionItem` (`key: "any"`) power four distinct collection types controlled by `purpose`:

* `"watchlist"` — **Convention:** Use the literal record key `rkey: "watchlist"` (`at://<did>/org.titlegraph.social.collection/watchlist`) for a user's primary watchlist so every TitleGraph app reads and toggles the same watchlist rather than creating duplicates.
* `"list"` — Ranked or unranked editorial/audience lists.
* `"festival_lineup"` — Official film festival selections. When authored by a verified festival, `sectionLabel` (e.g., `"Midnight"`) and `awardWon` (e.g., `"Grand Jury Prize Winner"`) on each `collectionItem` render Official Selection laurels on the referenced film's page.
* `"sales_slate"` — International sales agent market slates (e.g., `"AFM 2026 Slate"`).

### Deterministic `collectionItem` Record Keys

Using a deterministic hash of `${collectionUri}::${assetUri}` for `org.titlegraph.social.collectionItem` prevents duplicate entries if two clients add the same movie to a watchlist or collection concurrently:

```ts
export function buildCollectionItemRkey(collectionUri: string, assetUri: string): string {
  const key = `${collectionUri}::${assetUri}`;
  let h1 = 0xdeadbeef ^ key.length;
  let h2 = 0x41c6ce57 ^ key.length;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'ci-' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
```

---

## 3. Industry Profiles, Credit Claims, Screenings & Opportunities

* **Industry Profile (`org.titlegraph.actor.profile`):** Always written at `rkey: "self"`. Include `actorType`, `creditedName`, `headline`, `unionAffiliations`, `reelUrl`, `externalLinks` (`$type: "org.titlegraph.actor.profile#externalLink"`), `submissionConfig`, and `proprietaryIds` (`wikidata` Q-ID / `imdb` nm ID).
* **Bottom-Up Credit Claim (`org.titlegraph.catalog.credit`):** Written on a contributor's PDS with `assetRef` (movie or series AT-URI), `subject` (contributor DID), `role`, `name`, and optional `order`.
* **Festival & Theatrical Screenings (`org.titlegraph.delivery.screening`):** Links an `assetRef` to a `startTime`, `venueName` (or `venueRef`), `city`, `screenName`, `isPremiere`, `premiereType` (`"world"`, `"international"`, `"north_american"`, `"european"`, `"national"`, `"regional"`), and `ticketUrl`.
* **Representation (`org.titlegraph.social.representation`):** Represents either **talent** (`subject` = actor's `did:...`, `representative` = agency's `did:...`) or **project sales rights** (`subject` = movie/series `at://...`, `representative` = sales agent's `did:...`, plus `marketBadge`, `availableTerritories`, and `soldTerritories`).
* **Casting & Crew Opportunities (`org.titlegraph.social.opportunity`):** Attached to an `assetRef` (`movie`, `series`, `season`, or `episode`) with `category` (`"cast"` or `"crew"`), `roleTitle`, `department`, `unionStatus`, `compensationType`, `location`, `shootDates`, and `status` (`"open"` or `"closed"`).
