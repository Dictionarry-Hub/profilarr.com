# Search

Design for the search system: a pre-built static index with a hand-rolled fuzzy scorer running in
the browser.

## Concept

Search runs entirely in the browser against pre-built JSON index files.

The system has two parts:

1. **Index**: pre-built JSON shipped with the static site.
2. **Ranking algorithm**: a hand-rolled scorer running in the browser. No search library.

## Index

Search is scoped to the currently selected database. The index is split accordingly:

- **Core index**: Profilarr docs, dev logs, wiki articles, API reference. Shared by all databases.
- **Per-database index**: every PCD entity in one database, one file per database.

The client lazy-loads the core index and the active database's index on first search interaction.
Index files are emitted as prerendered endpoints (like the markdown artifact routes), not bundled
into the JS.

### Entry schema

```ts
{
	title: string;       // display name
	url: string;         // target route URL
	type: string;        // content type (dev-log, api-endpoint, quality-profile, ...)
	blurb: string;       // short description, built per type; displayed and searchable
	keywords: string[]; // searchable but never displayed (tags, arr types, quality names)
}
```

Body text is not indexed. Search matches against title, blurb, and keywords.

### Blurb builders

Each content type defines a function that builds its entry from its data at index build time. The
blurb serves two masters: searchable text and display text in the palette. Terms that are searchable
but not readable prose (tags, arr types, quality names) belong in keywords instead.

Descriptions are nullable across PCD entities (and absent entirely on some types), so every PCD
builder has a derived fallback.

Every builder also appends its type words to keywords ("quality profile", "regex", "custom format",
"naming", ...). Users search by kind, and the kind rarely appears in entity names or descriptions:
without this, "1080p profile" cannot find quality profiles.

| Type                | Blurb                                                                                               | Keywords             |
| ------------------- | --------------------------------------------------------------------------------------------------- | -------------------- |
| Dev log             | Frontmatter blurb, passed through                                                                   | Tags                 |
| Wiki article        | Frontmatter blurb, passed through                                                                   | Tags                 |
| Profilarr doc       | Frontmatter blurb, passed through; sections: "Section of" the page                                  | Frontmatter keywords |
| API endpoint        | Method plus path ("GET /api/v1/databases"); title from the operation summary                        | Tag name             |
| Quality profile     | Description, truncated. Fallback: upgrade-target sentence ("Upgrades until Bluray-1080p"). No stats | Tags, quality names  |
| Custom format       | Description. Fallback: condition-type summary ("3 conditions: release title, resolution, source")   | Tags                 |
| Regex               | Description. Fallback: truncated pattern                                                            | Tags                 |
| Delay profile       | Derived: protocol, delays, bypass ("Prefers usenet. 120 min torrent delay.")                        |                      |
| Naming              | Derived: "Radarr naming scheme, renaming enabled."                                                  | Arr type             |
| Media settings      | Derived: propers/repacks behavior, MediaInfo on/off                                                 | Arr type             |
| Quality definitions | Derived: tier count and range ("12 quality tiers, SDTV to Remux-2160p.")                            | Arr type             |

Docs pages also add one entry per `##` and `###` heading (`buildDocSectionEntries` in
`src/lib/shared/utils/search/docs.ts`), titled `Page: Heading` and linked to the heading's anchor,
so a term that only appears in a section heading, like Unraid on the Docker page, is findable.
Anchors are computed the way rehype-slug assigns them. Terms that appear in no heading go in the
page's `keywords` frontmatter.

The API reference is indexed per endpoint, one entry per operation, with URLs anchored into the
single API reference page by operationId (`/api/v1#getDatabases`). The page already renders
`id={operationId}` on every endpoint section. No per-tag entries in v1.

## Ranking Algorithm

A pure function `(query, entries) -> ranked results` in `src/lib/client/search/`, fully separate
from the UI. Four stages:

1. **Normalize.** Lowercase, strip diacritics and punctuation, collapse whitespace. Index entries
   are normalized and tokenized once at load; the query per keystroke.

2. **Match per token, in tiers.** Each query token is checked against field tokens in order of
   strictness, stopping at the first hit:
    - exact match: 1.0
    - prefix match: high, scaled by typed coverage
    - substring match: mid
    - fuzzy match: Damerau-Levenshtein capped at edit distance 2, scored by `1 - distance / length`

    The edit distance pass only runs for entries that failed the cheap string checks. No
    subsequence/acronym matching (fzf-style) in v1.

3. **Aggregate to an entry score.** Each query token takes its best match anywhere in the entry;
   scores are averaged. Title matches outweigh blurb matches (blurb at roughly half weight). No type
   boosts in v1. Unmatched tokens split into two cases:
    - A token that matches _some_ entries but not this one (a discriminating token, e.g. "sonarr")
      applies a penalty multiplier scaled by that token's strongest match anywhere in the index:
      missing a strong keyword costs the full penalty, missing a word that only grazes a blurb
      somewhere barely registers.
    - A token that matches _nothing in the entire index_ ("best", "how") is qualifier language, not
      failed navigation. It is dropped from text scoring with no penalty.

4. **Gate and rank.** Admission requires at least one real token match (so nonsense queries return
   empty) plus a band relative to the top candidate's text score. Surviving candidates are ordered
   by text score descending, with deterministic title tie-breaking.

All weights, tiers, and thresholds live in one constants block
(`src/lib/client/search/constants.ts`) and are tuned by feel against a test suite.

## UI

A command palette modal (`SearchPalette` in `src/lib/client/ui/search/`, built on `SearchInput` in
popup mode), opened with Ctrl+K / Cmd+K or the sidebar search field. Results render as a flat ranked
list with type badges, in the exact order the scorer returns: the ranking is the product, and the UI
does not regroup it. Result counts are constants, never responsive.

Index files lazy-load on first open and are cached per database (`src/lib/client/search/load.ts`).
An empty query prompts the user to start typing (`"Start typing to search."`). Selecting a result
closes the palette and navigates directly to the entry URL.

## Open Questions

- Exact scoring weights, tiers, and thresholds (constants in `src/lib/client/search/constants.ts`,
  tuned by feel).
