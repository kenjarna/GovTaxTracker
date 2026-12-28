# Snapshot provenance

The December 2026 pilot reuses the existing research downloads. Original downloads live under `data/raw/`. The curated contract list and generated city extract live under `data/published/`. Derived JPEGs live under `data/previews/`. SHA256SUMS covers the two raw text files, dictionary, PDFs and curated contract listing. Preserve their bytes. The generated city extract is checked by rebuilding it.

## [Gateway downloads](https://gateway.ifionline.org/public/download.aspx)

- Annual Financial Reports → Disbursements by Fund → All → 2025 produced funds-2025.txt. Filter SBOA ID 49-029.00 (Indianapolis Consolidated City). City/Town misses this government unit.
- Annual Financial Reports → Disbursements by Fund and Department → City/Town → 2025 produced departments-2025.txt. Reference only.
- [AFR.xls](https://gateway.ifionline.org/guides/downloads/FileLayoutDocumentation_AFR.xls) describes the layouts.

The pipe-delimited financial report has 861 selected rows totaling $2,542,862,008.39. Subtract $748,267,299.87 in D704 interfund transfers for $1,794,594,708.52. This is a disbursement measure, not a budget. Chart shares use exact cents before rounding.

## [Gateway vendor contracts](https://gateway.ifionline.org/public/contract-search/)

Select Indianapolis Consolidated City (2425). The snapshot captured 14 filings from the last page (126) of 6,264 results. contracts.json retains the public listing fields and attachment filenames. Browser form state and temporary request files are excluded. Page numbers may change. Match by vendor, signature date and filename.

Schmidt Associates records 87761 and 88225 supplied 22751.pdf and 22751-A1.pdf (original filename 22751 A1.pdf). Amendment 1 page 1 explains the $7,500 scan increase. The 22.4% change uses $33,500 as the denominator. Other amendment labels rely on filename suffixes. No spending rows are attributed to these contracts.

The two local JPEG previews are page one of their matching archived PDFs, generated with pdftoppm -singlefile -scale-to 1080 -jpeg.

## Map geometry

The US Atlas 3 Albers state boundaries are distributed with the app via npm. The map uses Census state FIPS 18 for Indiana. The marker identifies the state and does not indicate project locations. See site/map-licenses.txt for attribution.
