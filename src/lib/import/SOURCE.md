# Public-domain Bible text sources

All v1 text is public domain. Do not wire licensed APIs.

## English translations

| Code | Source | URL |
|------|--------|-----|
| WEB | Bible SuperSearch JSON | https://api.biblesupersearch.com/api/download?bible=web&format=json |
| KJV | Bible SuperSearch JSON | https://api.biblesupersearch.com/api/download?bible=kjv&format=json |
| ASV | Bible SuperSearch JSON | https://api.biblesupersearch.com/api/download?bible=asv&format=json |

License note from WEB download: “This Bible is in the Public Domain.”

## Arabic

| Code | Source |
|------|--------|
| SVD | Smith Van Dyke (Bible SuperSearch `svd` or equivalent PD dump) |

## Originals

| Code | Language | Corpus | Bible SuperSearch module |
|------|----------|--------|--------------------------|
| WLC | Hebrew | Westminster Leningrad Codex (OT) | `wlc` |
| TR | Greek | Textus Receptus (NT) | `tr` |

Caches under `data/sources/` (gitignored).

## Strong's

| Asset | Source |
|-------|--------|
| Hebrew / Greek lexicon | Open Scriptures `strongs-*-dictionary.js` (CC-BY-SA packaging of public-domain Strong’s) |
| Word alignment | Bible SuperSearch `kjv_strongs` (Authorized KJV with Strong’s tags in verse text) |

Import: `npm run import:strongs` — lexicon upsert + `word_alignments` from `{H####}` / `{G####}` tags (morphology `{(H8804)}` skipped).
