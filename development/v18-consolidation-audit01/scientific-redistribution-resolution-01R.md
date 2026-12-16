# Scientific redistribution resolution proposals (01R)

Narrowly scoped proposals only. **No third-party contact, no catalogue download, no pack mutation** in this task.

## 1. Sloan Great Wall — SDSS DR8 / astroML-derived population

### Current production usage vs redistribution

| Fact | Evidence |
|---|---|
| Legacy production Sloan stop exists in shipped V17 | Installed control; not upgrade packs |
| Accepted upgrade 04C-B uses **local** SDSS-derived tables | [v18-stage04a/REPORT.md](../v18-stage04a/REPORT.md), [v18-stage04c-b/REPORT.md](../v18-stage04c-b/REPORT.md) |
| **Retention in private workspace ≠ permission to redistribute** | [v18-stage05b-1/RIGHTS.md](../v18-stage05b-1/RIGHTS.md) |

### Resolution options (pick one per owner scope)

| Option | Scope | Ship posture |
|---|---|---|
| **A — Hold upgrade** | Integrate batches without Sloan 04C-B packs | Production keeps legacy Sloan encounter; no SDSS rows in distributable |
| **B — ARC written clearance** | Pursue draft inquiry in RIGHTS.md (owner/legal) | If granted: offline pack + notices per ARC terms; manifest SHA-256 |
| **C — DESI reselection (partial)** | 05B-1 rejected **full** Sloan replacement | New artistic/scientific review required; not automatic blocker relief |
| **D — Illustrative-only layer** | Authored field without SDSS row redistribution | Card/science must label non-survey population; separate validation |

### Authoritative evidence required

1. **Written ARC/SDSS response** on commercial use of DR8 spectroscopy/photometry including astroML extract paths cited in RIGHTS.md.
2. **astroML packaging terms** if any derived subset is shipped (separate from SDSS).
3. **Transformation log** proving no concatenation with DESI without independent clearance (RIGHTS register rule).
4. Owner **scope record** choosing A–D before integration Stage 4.

---

## 2. Coma Cluster — mixed-source catalogue

### Current state

| Layer | Source | Redistribution |
|---|---|---|
| DESI Iron preparation | CC BY 4.0 | Favourable with full acknowledgement block |
| Literature tables (Veale/Harris et al.) | Not demonstrated for product | **Hold** per 05B-3a/3b |
| Legacy / imaging crossmatches | Unverified | Hold until traced |

### Resolution options

| Option | Scope |
|---|---|
| **A — DESI-only Coma pack** | Ship only rows traceable to DESI Iron with manifest; strip or exclude literature membership tables from distributable |
| **B — Per-table clearance** | Document each non-DESI table license; replace with separately cleared measurements for named giants only |
| **C — Defer Coma destination** | Scope A without Coma (257 stops + upgrades per deferral policy) |
| **D — Private fixture only** | Local research continuation; **no** offline pack in public RC |

### Authoritative evidence required

1. **Republication rights** for each literature table used in membership/brightness (Veale/Harris and any others cited in 05B-3 reports).
2. **SDSS DR18 / legacy trace** for any spectrum referenced in published analysis links (RIGHTS.md) — per-row release terms.
3. **Legacy Surveys / SGA** acknowledgements if any imaging-derived fields ship.
4. **Pack validation output** (05B-4c rule) on whichever option is chosen.
5. Demonstration that **production usage** of a local blended scene did not establish **redistribution** rights (explicit in audit disposition).

---

## 3. Boötes Void — DESI-derived pack

### Current state

| Fact | Evidence |
|---|---|
| 05B-2A/2B preparation | DESI DR1 Iron / BGS_BRIGHT |
| Licence | CC BY 4.0 with mandatory acknowledgement |
| Footprint gap | Acceptable limitation if labeled (OBL-016) |

### Resolution options

| Option | Scope |
|---|---|
| **A — Ship DESI-derived pack** | Default favourable path: manifest + verbatim DESI acknowledgement offline + measured/inferred labeling |
| **B — Illustrative augmentation only** | If any non-DESI row added later, separate clearance per row |
| **C — Hold** | Only if DESI manifest or transformation log incomplete |

### Authoritative evidence required

1. **Input manifest** SHA-256, retrieval date, transformation log ([RIGHTS.md](../v18-stage05b-1/RIGHTS.md) checklist).
2. **Complete DESI acknowledgement block** captured verbatim from current [official source](https://data.desi.lbl.gov/doc/acknowledgments/) at packaging time.
3. **Citation set** (DESI DR1 paper + Hahn/Ross/sample papers as applicable).
4. Confirmation **no SDSS rows** are concatenated into the distributable Boötes pack without OBL-002 resolution.
5. **Pack validation** script output archived in development evidence (not merely local `runs/`).

---

## Cross-cutting rule (01R)

**Existing production or legacy private fixture retention does not establish redistribution clearance.** Each offline pack needs an explicit rights record before Stage 6 packaging.