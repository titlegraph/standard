---
title: Writing Compatible Records
description: Production TypeScript patterns for publishing Movies, Series, Seasons, Episodes, Artwork Blobs, and Streaming Offers that interoperate cleanly with OpenMDb and TitleGraph AppViews.
---

This guide provides vendor-neutral TypeScript examples using `@atproto/api` and `@titlegraph/lexicons` for streaming services, distributors, aggregators, and tools publishing TitleGraph catalog and delivery records.

---

## Compatibility Checklist

To ensure records written to your PDS index cleanly across OpenMDb and other TitleGraph AppViews:

1. **Include explicit `$type` fields on nested objects:** Always set `"$type": "org.titlegraph.catalog.core#metadata"` on `metadata` and `"$type": "org.titlegraph.catalog.core#proprietaryId"` on items inside `proprietaryIds`.
2. **Always include `metadata.productionStatus`:** Both `title` and `productionStatus` (`"pitch"`, `"script"`, `"development"`, `"pre-production"`, `"production"`, `"post-production"`, `"completed"`, or `"released"`) are required on every `movie`, `series`, `season`, and `episode` metadata object.
3. **Include `proprietaryIds` (`wikidata`, `imdb`, `tmdb`) or `canonicalRef`:** This enables AppViews to merge your streaming offers, artwork, and discussion threads onto the canonical title page automatically.
4. **Respect AT Protocol's 1 MB Blob Ceiling:** Keep uploaded artwork blobs (`imagePortrait`, `imageLandscape`, `imageBackground`, `titleTreatment`) at or below **980,000 bytes** before calling `com.atproto.repo.uploadBlob`.
5. **Express Offer Prices in Integer Cents:** On `org.titlegraph.delivery.offer`, `price` is an integer in minor currency units (`1499` for `$14.99 USD`), not a float.
6. **Delete Expired Offers:** When a title leaves its streaming availability window, delete the `org.titlegraph.delivery.offer` record (`com.atproto.repo.deleteRecord`) while keeping the underlying `org.titlegraph.catalog.*` record intact.

---

## 1. Uploading Artwork Blobs & Resolving Blob URLs

TitleGraph `core#metadata` supports four distinct artwork slots so TV, desktop, and mobile interfaces never have to crop incompatible aspect ratios:

* `imagePortrait` (`2:3` or `3:4` vertical poster — JPEG/PNG/WebP)
* `imageLandscape` (`16:9` titled hero / thumb key art — JPEG/PNG/WebP)
* `imageBackground` (`16:9` textless backdrop — JPEG/PNG/WebP)
* `titleTreatment` (Transparent PNG/WebP logo treatment)

```ts
import { AtpAgent, BlobRef } from '@atproto/api';

const MAX_SAFE_BLOB_BYTES = 980_000; // Stay safely under ATProto's 1,000,000-byte limit

export async function uploadArtworkBlob(
  agent: AtpAgent,
  imageUrl: string,
  fallbackMime = 'image/jpeg'
): Promise<BlobRef | undefined> {
  const res = await fetch(imageUrl);
  if (!res.ok) return undefined;

  const buffer = await res.arrayBuffer();
  if (buffer.byteLength > MAX_SAFE_BLOB_BYTES) {
    console.warn(`Skipping ${imageUrl}: ${buffer.byteLength} bytes exceeds 980KB limit`);
    return undefined;
  }

  const encoding = res.headers.get('content-type') || fallbackMime;
  const uploaded = await agent.com.atproto.repo.uploadBlob(
    new Uint8Array(buffer),
    { encoding }
  );
  return uploaded.data.blob;
}

/**
 * Standard XRPC URL for rendering a TitleGraph blob stored on any PDS.
 */
export function getStandardBlobUrl(pdsUrl: string, did: string, cid: string): string {
  const cleanPds = pdsUrl.replace(/\/$/, '');
  return `${cleanPds}/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${encodeURIComponent(cid)}`;
}
```

---

## 2. Publishing a Movie & Preserving Verified Credit DIDs

When re-syncing catalog metadata from an internal CMS, take care **not to overwrite existing AT Protocol `did` links** on `metadata.credits` that may have been attached when cast or crew claims were verified.

```ts
import { AtpAgent } from '@atproto/api';
import { TID } from '@atproto/common-web';
import type { Movie, CreditItem } from '@titlegraph/lexicons';

export function mergeCreditsPreservingDids(
  incoming: CreditItem[],
  existing?: CreditItem[]
): CreditItem[] {
  const existingDidByRoleAndName = new Map<string, string>();
  for (const prev of existing || []) {
    if (prev.name && prev.role && prev.did) {
      const key = `${prev.name.trim().toLowerCase()}|${prev.role.trim().toLowerCase()}`;
      existingDidByRoleAndName.set(key, prev.did);
    }
  }

  return incoming.map((c) => {
    const key = `${c.name.trim().toLowerCase()}|${c.role.trim().toLowerCase()}`;
    const resolvedDid = c.did || existingDidByRoleAndName.get(key);
    return {
      ...c,
      ...(resolvedDid ? { did: resolvedDid } : {}),
    };
  });
}

export async function publishMovieRecord(agent: AtpAgent) {
  const repoDid = agent.session!.did;
  const rkey = TID.nextStr(); // Or a deterministic record key when updating via putRecord
  const nowIso = new Date().toISOString();

  const imagePortrait = await uploadArtworkBlob(
    agent,
    'https://cdn.example.com/posters/glass-harbor-2x3.jpg'
  );
  const imageLandscape = await uploadArtworkBlob(
    agent,
    'https://cdn.example.com/posters/glass-harbor-16x9.jpg'
  );

  const movieRecord: Movie = {
    $type: 'org.titlegraph.catalog.movie',
    openGraphType: 'video.movie',
    schemaUrl: 'https://schema.org/Movie',
    durationSeconds: 6840,
    trailerUrl: 'https://cdn.example.com/trailers/glass-harbor/master.m3u8',
    createdAt: nowIso,
    updatedAt: nowIso,
    metadata: {
      $type: 'org.titlegraph.catalog.core#metadata',
      title: 'Glass Harbor',
      synopsis: 'A marine salvage crew uncovers a transponder thirty miles off the coast.',
      description:
        'When a winter storm exposes a scuttled freighter, a salvage diver and a maritime investigator race to decode its black box before the hull collapses.',
      url: 'https://stream.example.com/movies/glass-harbor',
      releaseYear: 2026,
      countriesOfOrigin: ['US', 'CA'],
      contentRating: 'PG-13',
      genres: ['Thriller', 'Mystery'],
      productionStatus: 'released',
      ...(imagePortrait ? { imagePortrait } : {}),
      ...(imageLandscape ? { imageLandscape } : {}),
      proprietaryIds: [
        {
          $type: 'org.titlegraph.catalog.core#proprietaryId',
          system: 'imdb',
          id: 'tt0000001',
        },
        {
          $type: 'org.titlegraph.catalog.core#proprietaryId',
          system: 'wikidata',
          id: 'Q42',
        },
      ],
      credits: [
        {
          role: 'Director',
          name: 'Jordan Vance',
          order: 1,
          did: 'did:plc:exampledirector123',
        },
        {
          role: 'Actor',
          name: 'Elena Rostova',
          character: 'Mara Vance',
          order: 2,
        },
      ],
    },
  };

  const res = await agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.catalog.movie',
    rkey,
    record: movieRecord,
  });

  return res.data; // { uri: "at://...", cid: "..." }
}
```

---

## 3. Publishing a Series, Season & Episode Hierarchy

Episodic television uses three linked collections where `season` points up to `seriesRef`, and `episode` points up to **both** `seriesRef` and `seasonRef`:

```ts
import { AtpAgent } from '@atproto/api';
import { TID } from '@atproto/common-web';

export async function publishSeriesHierarchy(agent: AtpAgent) {
  const repoDid = agent.session!.did;
  const nowIso = new Date().toISOString();

  // 1. Parent Series
  const seriesRkey = TID.nextStr();
  const seriesUri = `at://${repoDid}/org.titlegraph.catalog.series/${seriesRkey}`;

  await agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.catalog.series',
    rkey: seriesRkey,
    record: {
      $type: 'org.titlegraph.catalog.series',
      openGraphType: 'video.tv_show',
      schemaUrl: 'https://schema.org/TVSeries',
      totalSeasons: 1,
      isOngoing: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      metadata: {
        $type: 'org.titlegraph.catalog.core#metadata',
        title: 'Signal Line',
        synopsis: 'Night-shift relay operators track anomalies across Arctic cables.',
        productionStatus: 'released',
        releaseYear: 2026,
        genres: ['Drama', 'Sci-Fi'],
      },
    },
  });

  // 2. Child Season
  const seasonRkey = TID.nextStr();
  const seasonUri = `at://${repoDid}/org.titlegraph.catalog.season/${seasonRkey}`;

  await agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.catalog.season',
    rkey: seasonRkey,
    record: {
      $type: 'org.titlegraph.catalog.season',
      schemaUrl: 'https://schema.org/TVSeason',
      seriesRef: seriesUri,
      displayLabel: 'Season',
      displayNumber: '1',
      totalEpisodes: 8,
      createdAt: nowIso,
      updatedAt: nowIso,
      metadata: {
        $type: 'org.titlegraph.catalog.core#metadata',
        title: 'Season 1',
        productionStatus: 'released',
        releaseYear: 2026,
      },
    },
  });

  // 3. Child Episode
  const episodeRkey = TID.nextStr();
  await agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.catalog.episode',
    rkey: episodeRkey,
    record: {
      $type: 'org.titlegraph.catalog.episode',
      openGraphType: 'video.episode',
      schemaUrl: 'https://schema.org/TVEpisode',
      seriesRef: seriesUri,
      seasonRef: seasonUri,
      episodeNumber: 1,
      durationSeconds: 3120,
      createdAt: nowIso,
      updatedAt: nowIso,
      metadata: {
        $type: 'org.titlegraph.catalog.core#metadata',
        title: 'Cold Carrier',
        synopsis: 'Station 4 receives an unscheduled handshake from a decommissioned line.',
        productionStatus: 'released',
        releaseDate: '2026-10-04T00:00:00.000Z',
      },
    },
  });

  return { seriesUri, seasonUri };
}
```

---

## 4. Publishing & Sweeping Streaming Offers (`delivery.offer`)

Publish an `org.titlegraph.delivery.offer` record only when the asset actually has an active, playable stream within its license window.

* **Territory Syntax:** `allowedTerritories` and `excludedTerritories` accept ISO 3166-1 alpha-2 country codes (`"US"`, `"GB"`), ISO 3166-2 subdivisions (`"US-CA"`), or prefixed regional codes (`"zip:US:90210"`, `"dma:501"`). Leaving `allowedTerritories` empty or omitted signifies worldwide availability (minus any `excludedTerritories`).

```ts
import { AtpAgent } from '@atproto/api';
import type { Offer } from '@titlegraph/lexicons';

export async function syncStreamingOffer(
  agent: AtpAgent,
  params: {
    offerRkey: string;
    assetUri: string;
    isCurrentlyStreamable: boolean;
    watchUrl: string;
    licenseType: 'SVOD' | 'AVOD' | 'TVOD' | 'EST' | 'FAST';
    allowedTerritories?: string[];
    excludedTerritories?: string[];
    priceCents?: number;
    currency?: string;
    validFrom?: string;
    validThrough?: string;
  }
) {
  const repoDid = agent.session!.did;

  // Retract offer from PDS if the license window ended or title left streaming
  if (!params.isCurrentlyStreamable) {
    await agent.com.atproto.repo
      .deleteRecord({
        repo: repoDid,
        collection: 'org.titlegraph.delivery.offer',
        rkey: params.offerRkey,
      })
      .catch(() => undefined);
    return null;
  }

  const offerRecord: Offer = {
    $type: 'org.titlegraph.delivery.offer',
    assetRef: params.assetUri,
    platformRef: repoDid, // Or 'did:web:stream.example.com'
    licenseType: params.licenseType,
    watchUrl: params.watchUrl,
    ...(params.allowedTerritories?.length
      ? { allowedTerritories: params.allowedTerritories }
      : {}),
    ...(params.excludedTerritories?.length
      ? { excludedTerritories: params.excludedTerritories }
      : {}),
    ...(typeof params.priceCents === 'number' ? { price: params.priceCents } : {}),
    ...(params.currency ? { currency: params.currency } : {}),
    ...(params.validFrom ? { validFrom: params.validFrom } : {}),
    ...(params.validThrough ? { validThrough: params.validThrough } : {}),
  };

  return agent.com.atproto.repo.putRecord({
    repo: repoDid,
    collection: 'org.titlegraph.delivery.offer',
    rkey: params.offerRkey,
    record: offerRecord,
  });
}
```
