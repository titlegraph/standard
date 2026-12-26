---
title: Embedding Context in Bluesky Posts
description: How to anchor Bluesky posts (app.bsky.feed.post) to TitleGraph movies, series, seasons, and episodes so AppViews organize decentralized discussions automatically.
---

One of TitleGraph's core capabilities is turning standard **Bluesky (`app.bsky.feed.post`)** conversations into structured, spoiler-aware discussion feeds for every **movie, series, season, and episode**—without fragmenting the social graph or locking comments inside a single app.

Because AT Protocol records use extensible IPLD/JSON schemas, apps and streaming platforms can attach a TitleGraph reference directly onto a standard Bluesky post record while remaining 100% compatible with the official Bluesky app (`bsky.app`).

---

## How `titlegraphUri` Works on `app.bsky.feed.post`

To associate a Bluesky post with a TitleGraph media asset, include `titlegraphUri` at the top level of the `app.bsky.feed.post` record:

| Extension Field | Type | Required | Purpose |
| :--- | :--- | :---: | :--- |
| `titlegraphUri` | `string` (`at-uri`) | **Yes** | AT-URI of the `org.titlegraph.catalog.movie`, `series`, `season`, or `episode` being discussed. |
| `isSeedPost` | `boolean` | No | Set to `true` **only** on automated catalog/platform root posts that initialize a discussion thread for a title. |

### Supported Target Collections

`titlegraphUri` can reference any of the four creative-work record types:
* **Movie:** `at://<did>/org.titlegraph.catalog.movie/<rkey>`
* **Series (Show-wide discussion):** `at://<did>/org.titlegraph.catalog.series/<rkey>`
* **Season:** `at://<did>/org.titlegraph.catalog.season/<rkey>`
* **Episode (Episode-specific discussion):** `at://<did>/org.titlegraph.catalog.episode/<rkey>`

> **Spoke-to-Canonical Resolution:** You can set `titlegraphUri` to *either* a canonical TitleGraph URI (e.g., on `@openmdb.app`) *or* your own platform's spoke `org.titlegraph.catalog.*` URI. As long as your spoke record includes `metadata.canonicalRef` or matching `metadata.proprietaryIds` (`wikidata`, `imdb`, `tmdb`), TitleGraph AppViews automatically merge all posts under the canonical title.

---

## Example 1: Client-Side User Discussion Post

When a user posts a thought or reaction about a film or episode from an AT Protocol client, write a standard `app.bsky.feed.post` with `titlegraphUri`:

```ts
import { Agent, RichText } from '@atproto/api';

export async function postTitleDiscussion(
  agent: Agent,
  params: {
    text: string;
    titlegraphUri: string; // e.g. "at://did:plc:.../org.titlegraph.catalog.episode/..."
  }
) {
  const rt = new RichText({ text: params.text });
  await rt.detectFacets(agent);

  return agent.post({
    $type: 'app.bsky.feed.post',
    text: rt.text,
    facets: rt.facets,
    createdAt: new Date().toISOString(),
    titlegraphUri: params.titlegraphUri,
  });
}
```

---

## Example 2: Automated Platform Root ("Seed") Discussion Threads

Streaming services and distributors often create a canonical "root" Bluesky post for each title in their catalog so viewers on Bluesky or a streaming TV/web app have an immediate thread to reply to.

### Best Practices for Automated Catalog Threads

1. **Set `isSeedPost: true`:** TitleGraph AppViews like OpenMDb score title popularity from organic discussion velocity. Setting `isSeedPost: true` ensures automated catalog posts receive **0 artificial base trending points** on their own, while **every human reply** in the reply tree underneath earns full engagement weight and appears in the title's discussion feed.
2. **Use a Dedicated Titles Handle (Dual-Account Pattern):** Rather than flooding your main brand profile (`@stream.example.com`) with hundreds of automated catalog posts, publish `org.titlegraph.*` records and `delivery.offer`s on your primary brand repo (`@stream.example.com`), and publish automated `app.bsky.feed.post` seed threads from a dedicated companion account (e.g., `@titles.stream.example.com`) whose `titlegraphUri` points to the brand repo's `at://` asset URI.
3. **Only Use 16:9 Landscape Artwork for `app.bsky.embed.external`:** Bluesky renders external link cards at roughly `1.91:1`. Never pass a vertical `2:3` poster as `external.thumb`—use horizontal `16:9` / OpenGraph artwork and enforce a `<= 980,000` byte guard before uploading.

```ts
import { AtpAgent, RichText } from '@atproto/api';

export async function publishRootTitleThread(
  titlesAgent: AtpAgent,
  item: {
    title: string;
    synopsis: string;
    webLink: string;
    titlegraphUri: string; // Points to your brand PDS or canonical movie/series URI
    landscapeImageUrl?: string; // Must be 16:9 or 1.91:1 OG art (not 2:3 vertical!)
  }
): Promise<{ uri: string; cid: string }> {
  const postText = `${item.title}

${item.synopsis}

Join the conversation: ${item.webLink}`;
  const rt = new RichText({ text: postText });
  await rt.detectFacets(titlesAgent);

  let thumbBlob;
  if (item.landscapeImageUrl) {
    const imgRes = await fetch(item.landscapeImageUrl);
    if (imgRes.ok) {
      const imgBuffer = await imgRes.arrayBuffer();
      // Enforce ATProto's 1,000,000-byte blob limit
      if (imgBuffer.byteLength <= 980_000) {
        const uploaded = await titlesAgent.com.atproto.repo.uploadBlob(
          new Uint8Array(imgBuffer),
          { encoding: imgRes.headers.get('content-type') || 'image/jpeg' }
        );
        thumbBlob = uploaded.data.blob;
      }
    }
  }

  return titlesAgent.post({
    $type: 'app.bsky.feed.post',
    text: rt.text,
    facets: rt.facets,
    createdAt: new Date().toISOString(),
    titlegraphUri: item.titlegraphUri,
    isSeedPost: true,
    embed: {
      $type: 'app.bsky.embed.external',
      external: {
        uri: item.webLink,
        title: item.title,
        description: item.synopsis,
        ...(thumbBlob ? { thumb: thumbBlob } : {}),
      },
    },
  });
}
```

---

## How AppViews Organize & Thread Replies Automatically

Users replying from standard Bluesky clients (`bsky.app`, Graysky, Deck.blue, etc.) do **not** need a TitleGraph-aware client for their replies to appear in a movie or episode's discussion feed. TitleGraph indexers group discussions through three layers:

1. **Direct `titlegraphUri` Tagging:** Any `app.bsky.feed.post` on the firehose carrying `titlegraphUri` is indexed directly against the resolved canonical `at://` asset URI.
2. **Reply-Tree Inheritance (`reply.root` & `reply.parent`):** When any Bluesky user replies to an already-indexed discussion post (including an `isSeedPost: true` thread), the indexer inspects `record.reply.root.uri` and `record.reply.parent.uri` and automatically attaches the reply tree to the same movie, series, season, or episode.
3. **URL & External Registry Fallback Matching:** For standalone posts created in standard Bluesky clients without `titlegraphUri`, indexers can also match embedded URLs or facet links pointing to known AppView title routes (such as `openmdb.app/movie/<actor>/<rkey>`) or external registry URLs (`imdb.com/title/tt...`, `themoviedb.org/movie/...`, `themoviedb.org/tv/...`) against `metadata.proprietaryIds`.
