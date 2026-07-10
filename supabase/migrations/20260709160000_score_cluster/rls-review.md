# RLS review — score cluster (§11.1 licensing)

**The §6 licensing bullets, mapped:**

| Guarantee | Enforcement |
|---|---|
| Raw MusicXML/MXL never leaves the trusted tier | `score_files`: RLS on, **zero policies** — anon/authenticated cannot select even with the table name; only service role (bypasses RLS) reads. verify.sql #2 asserts this stays true. |
| Clients receive only derived artifacts | `score_versions`/`score_parts` selectable only via `fn_can_access_score` (assignment + published). Paths inside point at derived buckets; signed-URL TTL for `scores` is 5 min (packages/supabase). |
| Access keyed to assignment/license | `member_assignments` (direct or via section) is the sole access path; versions link to `score_files.license_id` → `licenses`. |
| Watermark every page | `score_versions.watermark_required` default true; the reader's Skia watermark layer consumes it (client work, PROMPT-13). |
| Every access logged | `access_logs` insert-own, immutable (no update/delete policies), analytics-read. Client SDK logs view/play/download; server logs bundle issuance. |
| No share/export path | No table models sharing; download bundles ride `downloads` (documents cluster) with `score_bundle` entity re-validated server-side. |

| Table | anon | authenticated |
|---|---|---|
| licenses | ∅ | `resources.upload` all |
| score_files | ∅ | **∅ (trusted tier only)** |
| score_versions / score_parts | ∅ | select if assigned+published; `resources.upload` all |
| part_mappings | ∅ | `resources.upload` all |
| member_assignments | ∅ | select own/section-targeted; `resources.upload` all |
| practice_sessions / events | ∅ | own-row all; sessions readable by `analytics.view` |
| score_annotations / bookmarks | ∅ | own-row AND score access |
| director_notes | ∅ | select with score access; `resources.upload` writes |
| repertoire_folders / folder_songs | ∅ | member read; `resources.upload` writes |
| access_logs | ∅ | insert own; `analytics.view` select; immutable |

**Escalation paths:** `fn_can_access_score` is security definer but reads only
assignment/section/version tables; it cannot see raw files. Annotations demand
BOTH ownership and access, so revoking an assignment also revokes the member's
ability to write new annotations (existing rows become invisible via the same
fn — acceptable; purge policy is a product decision noted for PROMPT-13).

**Residual risk:** `practice_sessions` director visibility (`analytics.view`)
exposes member practice patterns — §11.1 P3 rehearsal analytics is the stated
consumer; revisit privacy copy in settings when P3 ships.
