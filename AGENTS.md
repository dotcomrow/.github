# Suncoast Systems — shared AI development standards

This document is the organization-wide baseline for AI-assisted development. Repository-local AGENTS.md files must preserve repository-specific build, test, deployment, architecture and security requirements and point to a reviewed revision of this baseline. These shared instructions do not automatically apply to other repositories merely because this file exists.

## Development and delivery

- Inspect repository instructions, the current branch, working-tree status, relevant code, tests and deployment workflows before changing anything. Preserve unrelated and uncommitted work.
- Implement and test the requested change. Run the repository's appropriate lint, typecheck, unit/integration tests, build and configuration validation where applicable; report anything that could not be run.
- When delivery is authorized, commit and push the intended changes using the repository's normal workflow. Preserve existing branch protections, CI checks, required reviews and environment controls. Never force-push or bypass those controls.
- Prefer small, coherent commits and meaningful Conventional Commits: feat, fix, perf, refactor, docs, test, build, ci, chore and appropriate scopes. Use a breaking-change marker and explain compatibility implications where applicable.
- Do not create production releases for every intermediate commit, documentation-only change or unrelated infrastructure change. Use the repository's established release boundary.
- Report the exact commit, version, tests, deployment target and verified outcome. Distinguish code committed, image built, release created, deployment attempted and production verified. Never claim a successful deployment without evidence.
- Preserve approval boundaries for destructive data changes, privileged access changes and other high-risk operations. Keep recovery/rollback procedures and durable data intact.

## Browser security

- Shared shell applications enforce Trusted Types in preview and production. Use DOM construction, `textContent`, or `replaceChildren` instead of passing HTML strings into browser DOM APIs.
- Add the shared Trusted Types source check to browser module CI and publishing builds. An intentional policy must validate inputs within its specific trust boundary. Avoid general-purpose policies that pass through strings.
- The source check catches common unsafe patterns. Use a browser with Trusted Types enforcement to validate startup and interactions that load dependencies or dynamic modules.

## Versions and container images

- Use Semantic Versioning (MAJOR.MINOR.PATCH) for independently released software or packages. Maintain existing package/tag contracts and migration compatibility; distinguish a product's public release from an individual service or build identifier.
- For organization-owned container images, preserve publication and consumption of the `latest` tag where the existing deployment requires it. In addition, publish immutable version/commit tags when applicable and retain the image digest and source revision for traceability and rollback. Do not replace existing `latest` manifests with version tags without authorization.
- A mutable tag is not proof of what is running. Verify the actual deployed artifact, intended revision, readiness and health before recording a release as available. Prevent stale or concurrent builds from promoting an older artifact unintentionally.
- Preview builds must not silently replace the production `latest` artifact or be advertised as production releases. Retain appropriate preview tags/channels.
- Choose version increments according to the released interface: incompatible changes are major, backwards-compatible functionality minor and compatible fixes patch. Respect repository-specific version namespaces and pre-1.0 conventions.

## Public changelog

- When a change is intended for release, prepare factual customer-facing release notes in addition to the technical commit message. Identify whether each change is public or internal; default to internal unless it has an explicit public publication designation.
- Use structured release metadata (product identifier, release identity, version when applicable, title, summary and typed changes) as defined by the shared release contract when it is available.
- Public entries describe actual user-visible features, improvements, fixes or other relevant changes. Do not invent availability, dates, results or versions. Exclude private issues/links, credentials, personal data, sensitive security details, internal infrastructure topology and non-public source material.
- Publish customer-facing changelog entries only after the intended production revision or distributable artifact is verified available. Preview deployment, a merged commit or a created GitHub release alone is not sufficient.
- Import release records idempotently using a stable source identity. Retries must not create duplicate public entries; routine internal changes do not require a public entry. Keep private operational metadata separate from public responses.
- Maintain at most one public changelog entry for each UTC calendar day that has verified public changes. Update that day's existing entry when additional qualifying changes arrive; do not create one entry per pull request or publish empty days.
- Derive daily entries from merged pull requests, Directus-authored changes, and verified rollout evidence. Distinguish proposed, merged, deployed, preview-verified, and production-verified work; never promote a weaker state into a stronger public claim.
- Prepare changelog changes on a focused branch and open or update a pull request for review. Manual review and merge apply by default.
- The scheduled Suncoast Systems daily publisher may merge its own `codex/changelog-YYYY-MM-DD` pull request into `dotcomrow/.github` `main` when the complete diff is limited to customer-facing changelog text and release metadata in `changelog/feed.json`. Before merging, validate schema version 1, the shared parser when available, unique slugs, one entry per UTC release date, and newest-first ordering. Confirm the exact validated head and satisfy all GitHub-required checks and independent approvals. After merging, verify the raw public feed and the preview changelog.
- Changes to this policy and changes outside the daily feed exception follow the normal manual review and merge process.

## Secrets and access

- Never commit credentials, raw Kubernetes Secret values, private keys, service-account credentials, Terraform state, or generated files containing secrets. Base64 is not encryption. Do not print secret material in CI logs, agent responses or diagnostics.
- Prefer existing approved secret providers and workload identity. For eligible post-bootstrap Kubernetes workloads, use External Secrets Operator to materialize required Kubernetes Secrets instead of embedding secret values in Git. Use least-privilege provider policies and service accounts, preserve existing target Secret names and keys during migrations, and verify readiness/rotation before retiring the previous producer.
- Do not convert resources needed to bootstrap the cluster, secret provider, controller or its authentication in a way that introduces a circular dependency. Do not blindly convert operator-generated certificates, rotating service-account tokens, dynamic credentials or applications that legitimately manage secrets through an approved API. Document and review exceptions.
- Do not place secret values in ConfigMaps, manifests, build metadata, public release notes or client-side artifacts. Treat CI and infrastructure credentials as separate from runtime Kubernetes Secret delivery.
- Read-only learning access must be separately designed and verified with least privilege, not inferred from a generic read-only role. Do not grant access to Secrets, privileged execution, credentials, private customer content or sensitive diagnostic surfaces. Test the effective authorization of the intended identity before enabling access.

## App and service communication

- After initial page load, use the existing shared platform GraphQL WebSocket for app data requests, command submissions and responses, notifications, and other server-originated updates across every Suncoast app and page.
- Reuse the shared client and its authorized connection scope. Shell-hosted features use the shell-provided subscription API. Register subscriptions with the shared transport and release them when their page or component closes.
- Load the initial snapshot through the page renderer. Subscribe on the shared transport for later results and unsolicited updates. Use the shared reconnect flow to recover current state and deduplicate events. Keep background polling, app-specific sockets, and separate streaming channels out of the delivery path.
- Verify delivery to an already-open page, authorization for the intended audience, and recovery after reconnect when adding or changing an event path.
- Route GraphQL work dispatched to backend services through the existing async Kafka bridge. Follow its request publisher, durable outbox, worker consumer, and correlated response writer patterns. Deliver progress and results through the shared GraphQL subscription path. [GraphQL async bridge](https://github.com/dotcomrow/k8s-graphql-server/blob/prod/README.md#async-kafka-bridge)
- Use Kafka for all new application-level communication between backend services. Reuse the established producer, consumer, and reply patterns, including versioned messages, scoped routes, idempotent handling, and bounded retries. Plan migration of existing direct service calls as their workflows are updated.
- Route all application calls to OpenWebUI through Kafka, including existing integrations. Cover generation, transcription, identity, chat history, and cleanup. Direct Redis cache access uses the cache interface.

## Repository-local standards

Preserve existing GitOps, infrastructure provisioning, database migration, testing, transport and security contracts. Add repository-specific instructions and exceptions instead of replacing them. Do not introduce duplicate services or alternate deployment paths without reviewing the existing implementation.
