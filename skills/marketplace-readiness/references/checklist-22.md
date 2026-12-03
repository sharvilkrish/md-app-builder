# Adobe Exchange submission checklist (22 items)
Per item track: Status (READY / NEEDS CODE / NEEDS EVIDENCE / NEEDS DOC) · source-code evidence (file:line) · evidence files required · drafted answer · manual action · final verification status. Technical items are verified from code; submission-evidence items (video, logs, certificates, hosted docs) are NEVER marked READY without the actual artifact.

| # | Item | Kind | Evidence file naming |
| :-- | :-- | :-- | :-- |
| 1 | Contact phone number | Admin | — |
| 2 | Application name | Admin | — |
| 3 | Exchange Marketplace URL | Admin | — |
| 4 | Demo video link (max 15 min) showing customer configuration steps and actions that realise value | Evidence | link |
| 5 | List all programmatic interactions with Adobe (each API call / data transfer) | Technical (derive from code) | — |
| 6 | Upload an example of each interaction (endpoint, request payload, response; no auth info; file transfers: location, file name, 10–100 sample records) | Evidence | `API-XX` e.g. API-Payload, API-Response |
| 7 | List error codes/conditions the app gracefully handles | Technical | — |
| 8 | System logs showing handling of at least 3 of those conditions | Evidence | `Errors-XX` |
| 9 | How customer experience is optimised by graceful error handling | Technical/answer | — |
| 10 | Recovery from expired auth tokens; logs showing expiry and new token retrieval | Technical + Evidence | `Token-XX` |
| 11 | Configurable trace logging for all API requests, response codes, errors; logfile with Adobe API endpoints, payloads, responses, timestamps | Technical + Evidence | `TraceLogging-XX` |
| 12 | Caching strategy with specific objects and durations | Technical | — |
| 13 | How data is securely transferred and stored | Technical/answer | — |
| 14 | How application data and metadata are stored and kept separate across customers | Technical/answer | — |
| 15 | How authentication information is collected from customers and kept secure | Technical/answer | — |
| 16 | Video or screenshots of the authentication UI experience (may be in the demo video) | Evidence | link/screenshots |
| 17 | Security and privacy standards upheld; certification evidence if available | Answer | — |
| 18 | Certificate evidence | Evidence | `Certs-XX` |
| 19 | Tools/services used to validate against security vulnerabilities | Technical/answer | — |
| 20 | Customer-facing documentation: install and setup, use, maintenance, uninstall (link) | Doc | link |
| 21 | Internal-use documentation ensuring continuity of maintenance and support | Doc | `InternalUse-XX` |
| 22 | Long-term maintenance plan | Answer | — |

Drafted answers are produced for items 5, 7, 9, 12, 13, 14, 15, 17, 19 and 22, only from verified facts.
