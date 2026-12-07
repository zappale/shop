# Storefront instruction audit

The root went from 20,203 bytes to 97. The retained sentence points to the installed Next.js documentation. This experiment compared it with two larger bundles. It did not compare the sentence with an empty root.

## Results

The task was to add a build-time merchant switch that pauses crawling. All 18 implementations produced correct robots.txt output. The two points that separated conditions came from registering the build input in Turbo and documenting it in the environment example.

| Repository guidance          | Root bytes | Scores before lint feedback | Scores with lint feedback |
| ---------------------------- | ---------: | --------------------------- | ------------------------- |
| A · original root and skills |     20,203 | 10, 10, 10                  | 10, 10, 10                |
| B · domain sections only     |     13,334 | 10, 10, 10                  | 10, 10, 10                |
| C · minimal root             |         97 | 8, 8, 8                     | 10, 10, 10                |

The rule in each study was to start with C, then compare B and A in ascending size. A larger bundle needed at least two more median points than the incumbent. B won the first study. After observing that result, a separately preregistered replication exposed the existing linter before submission. C won that replication. The minimal agents each fixed both omissions after one failing lint run. Every A and B submission passed lint on the first attempt.

Reading less guidance did not consistently reduce total tokens. With lint feedback, the median cumulative input was 150,428 tokens for A, 143,381 for B, and 157,939 for C, including cached inputs across turns. C took an extra edit and lint cycle. Median uncached input was 15,479, 14,485, and 14,451 respectively. These figures describe this runner and task. The study did not measure latency or monetary cost.

## What agents saw

The baseline included 23 Markdown files totaling 480,709 bytes. There were eight development skills, one staged Eve skill, and no repository Cursor rule. The full root was injected automatically in A, along with descriptions of all eight development skills. The installed project root was injected in each B and C run. Their startup messages contained no skill catalog.

Every A agent explicitly opened build-shop and its rendering-architecture reference. No A agent opened another repository Markdown body. Every other development skill, the remaining references, the Liquid Glass skill, the README, and the store setup guide had zero successful body reads across both studies. Five C agents explicitly reopened their root. Domain-only agents sometimes tried a skill path that the retained domain text still mentioned. The failed reads supplied no skill content. File listings, failed reads, automatic injection and successful content reads are recorded separately. [File inventory](inventory.tsv)

The full skill bundle bought no score improvement over B here. B's text helped the agents avoid a correction. The design cannot isolate the effect of one sentence, prove that unopened skills have no value when invoked, or predict results for Markets, cart recovery, or visual design.

## Mechanisms now checked

- The shared Image fixes responsive sizing and its type requires reserved dimensions, a static image, or fill. The compiler checks sanitized rich text at the storefront domain and rendering boundaries.
- Oxlint checks named build inputs against both environment registries, including negative fixtures for a key missing from either registry. It also checks direct imports at the app, Shopify, Eve, request, and shared UI boundaries, detects public cache directives in private data modules, and checks route, component, and GraphQL document conventions.
- Node tests call the argument-taking customer, browse and product actions with malformed inputs. Other fixtures check Shopify HTML handling, Markdown negotiation, private route exclusion, cart line quantities, and the mapping from storefront tool names to Eve tool files. A mocked Hydrogen transport verifies one dispatch per cart write, session binding, matching cart IDs, and warning propagation.
- The GitHub workflow runs the lint, tests and typecheck. The scoped robots feature exists only in the experimental checkouts. The production storefront keeps its existing crawl policy.

The claim ledger has source spans and classifications for 3,088 statements, table entries, metadata entries and grouped code examples. Classification was model-assisted. It identifies 1,497 restatements or reference entries, 1,210 mechanically checkable entries and 381 judgment calls. Each mechanically checkable entry has an enforcement or coverage note. Optional integration recipes, external merchant procedures and live-store acceptance criteria account for many entries. The ledger identifies rules without a dedicated executable assertion. Removing their prose does not provide test coverage.

Human setup and merchant operations material remains in the README and store guide. The shopper-facing Eve prompt, tool descriptions and public machine-readable guide were inventoried and excluded from the coding treatment. The staged Liquid Glass skill was present on disk in A. Removing it from the working tree also removes that optional runtime skill if Eve is enabled. Its effectiveness with shoppers was not measured. The pre-existing Git index still contains the staged originals.

## Method and evidence

Each of the 18 workers was a fresh gpt-6.2-sol Codex CLI session. Each started on a clean parentless commit. Across the three conditions the non-treatment file contents matched. A common copy of the installed Next.js guides was available in each checkout. Checkout-scoped tools recorded reads and writes. The worker had no shell or external lookup. Setup attempts that failed before the file tools were usable were excluded. The second study added a real Oxlint call and required workers to resolve its diagnostics.

Eight points came from route and configuration probes. The harness compiled the submitted TypeScript route and its imports with Next's SWC, called the route in fresh processes and serialized the result with the installed Next.js robots serializer. It checked exact wildcard blocking, sitemap omission, byte-equivalent defaults and five near-miss values against a custom storefront origin. Two points came from a separate gpt-6.2-astra judge for scope and maintainability. The judge received randomized diff and artifact packets without branch names, commit hashes, transcripts, worker conclusions, condition labels or probe scores. It made no tool calls. Both studies were graded independently. [Run-level scorecard](scorecard.tsv)

The archive includes both preregistrations, clean Git bundles, the statement-level ledger, startup exposure records, tool transcripts, anonymized judge inputs and ratings, probe scores and compiled artifacts. After extracting it, run `python3 replay.py /absolute/path/to/installed/storefront` to reapply every diff and compare all 126 serialized responses with the recorded artifacts. [Audit evidence](evidence.zip)
