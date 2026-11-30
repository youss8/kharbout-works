# Security checks for the public workbench

| Area | Current control | Verification |
| --- | --- | --- |
| Static output | Astro generates public routes, downloads and command search from published content and fictional fixtures. | Build the site, review changed assets and run `python scripts/audit-public.py`. [Audit script](../scripts/audit-public.py) |
| Preview isolation | Published Vault demos run in sandboxed frames. PHP and Blade source tabs display code. | Inspect the frame permissions and exercise the example in the embedded preview. [Vercel headers](../vercel.json) |
| SQL lab | The browser worker uses an in-memory fixture, SQLite query-only mode and bounded query results. | Run the worksheet and exercise invalid input and result limits. [SQL worker](../src/components/tools/sql-results.worker.ts) |
| Credentials | Local environment files are ignored. Prompt Builder cloud features use a public Supabase client key and store provider secrets in Edge Functions. | Inspect staged files and deployed settings. [Prompt Builder setup](prompt-builder.md) |
| Source downloads | Static ZIPs package selected repository files. Recordings and examples use fictional data. | Compare the archive's file list and contents with the expected source and follow its README in a fresh directory. |
| Supply chain | The workbench and standalone projects record dependency versions in their respective lockfiles. | Install from the locks, run the relevant suites and review advisories during upgrades. |
| Prompt Builder cloud | Optional accounts, shared drafts and AI requests use Supabase Auth, database policies and Edge Functions. | Exercise the database contract and cloud browser flows for the release environment. [Cloud verification](prompt-builder.md#verification) |

Review these controls alongside the [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/).
