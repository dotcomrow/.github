# Suncoast Systems public changelog feed

This is the public, customer-facing release feed. Entries may be staged for review when they are explicitly approved and verified on their stated release channel; preview entries must not claim production availability.

The JSON document has schema_version 1 and an entries array, newest release first. Each entry contains a stable slug, product_key, product_label, semantic version, title, summary, released_at (UTC ISO 8601) and changes (type_key, title, optional description). Entries are generated only from explicitly public releases with verified availability on their stated release channel. Internal source metadata, repository identifiers, credentials, source revisions and deployment evidence are not part of the public contract.

The Suncoast Systems website can fetch feed.json without authentication. Keep page layout and static presentation content in the existing CMS; format dates, group by month, filter, search and paginate in the server-side renderer. Do not insert illustrative releases into this live feed.
