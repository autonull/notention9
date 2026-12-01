# **Notention: architecture and direction**

## **Executive assessment**

Notention is attempting to combine four systems:

1. A **local-first semantic workspace** where notes can express facts, needs, offers, constraints, and intentions.
2. An **ontology and matching engine** that understands typed properties and relationships rather than relying only on text search.
3. A **policy-aware action layer** that can turn a note or intent into a permitted workflow, potentially using an agent.
4. An **optional peer-to-peer network** for discovering, sharing, and coordinating across devices and people.

That is a coherent and potentially useful vision. The strongest idea is that the note is not merely a document: it is a human-readable object that can also carry structured meaning and become an interface to a task or interaction. The repository describes this as “everything is a note.”&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



My central conclusion is that **the semantic core and the UISG planning/evaluation machinery are further along than the fully generated user experience**. The codebase has several ingredients for adaptive UI, but they are not yet one integrated runtime system. UISG currently acts more like a structured design-and-test control plane than a system that can generate the complete production interface from intent.

That distinction should guide the next phase.

## **1. What UISG actually is**

UISG means **UI/UX Space Graph**. It models the relationship between what a person is trying to do and the interface that supports it.

Its graph contains:

- **Intents** — the user's desired outcome.
- **Capabilities** — what the system can do to achieve it.
- **Flows and steps** — the path through an interaction.
- **Surfaces** — the UI components or routes involved.
- **Predicates and guards** — the conditions under which a step is available.
- **Effects** — what an action changes, including its risk and confirmation requirements.
- **Edges and variants** — how those pieces connect and which alternatives can be evaluated.

It also records context such as actor, expertise, device, connectivity, and locale. This is a meaningful foundation for a UI that can adapt to both the task and the circumstances in which it is being performed.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The key architectural nuance is that the UISG documentation explicitly says **application code remains authoritative**. If the graph and the application disagree, the graph is considered stale. That means UISG is not yet the single source of truth for the running application.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



### **The current generation pipeline**

The code I inspected suggests a pipeline approximately like this:

**UISG graph**

Intents, capabilities, flows, steps, surfaces, predicates, effects, variants

**Validation and analysis**

Schema checks, graph relationships, flow analysis, lifecycle and status checks

**Journey compiler**

Converts implemented flows into test journeys

**Surface code generator**

Emits React components, tests, and prop schemas

**Skeleton generator**

Builds a generated preview of flows and actions

**Experiment and analysis tools**

Compare contexts, themes, viewports, and variants

**Hand-built application remains authoritative**

The production React UI is still the final implementation.

This is not just documentation: there are graph validators, journey conversion, simulation, surface templates, code generation, and experiment commands in the implementation.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



But the generated UI should not be mistaken for a complete dynamic interface engine. The documented skeleton is a preview and scaffolding mechanism. It renders flow steps, guards, and effect confirmations; it does not automatically reproduce the actual application workflow or execute the underlying domain operations.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The generator also has a relatively bounded template vocabulary: item, panel, editor, and status shapes, with custom templates as an extension point. That is useful for generating conventional React surfaces, but it is not yet a general-purpose layout and interaction language.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



**The most revealing result:** the UISG status report says the generated preview was kept as scaffolding rather than accepted as a production replacement. In the reported comparison, the generated journey took 25 steps versus 8 for the hand-built version, and 995 ms versus 914 ms; the report also notes that no human feedback was collected in that pass. Those results are not proof that generation is inherently inferior. They show that the current generator has not yet demonstrated that it can produce a better user experience.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



## **2. There are several UI systems, not one**

The repository contains at least four related but distinct mechanisms. This is both an asset and an architectural risk.

| Mechanism                  | What it does                                                                                                     | Current role                                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Ontology-driven UI         | Uses note types, property schemas, value types, and UI hints to select fields and controls                       | Generates or configures parts of forms and editors                                     |
| Strategy/seam system       | Selects an implementation for a UI responsibility such as capture, matching, explanation, or layout              | Runtime component and strategy selection                                               |
| UISG                       | Models user goals, capabilities, flows, surfaces, guards, effects, and variants                                  | Planning, validation, journey generation, experimentation, and surface code generation |
| Build-time code generation | Produces things such as decision trees, property types, route types, metaphor registries, and reactive selectors | Developer infrastructure                                                               |

The strategy system is particularly important. It defines replaceable UI seams and strategies, with profiles and resolution logic to select an implementation. That is a strong abstraction: instead of hard-coding a single way to perform every interaction, the application can choose among known implementations.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The problem is that these mechanisms are not yet one unified model. Ontology hints, strategy registrations, UISG surfaces, template definitions, and application components each describe parts of the interface. The build pipeline adds another layer of generated artifacts.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The production application remains conventional React. For example, `NotesView` uses React state and hooks, applies ontology-based filtering, and assembles the history rail, editor, and alternate views. The existing UI is not generally being rendered from the UISG graph.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The architecture work is moving toward unification. `TODO37` reports a unified strategy system, component base abstractions, a plugin system, and a reactive state layer. However, the existing view context still uses React context and local component state; the presence of a new state infrastructure should not be confused with completed migration.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



**Recommendation:** do not add a fifth UI-generation mechanism. Consolidate the existing ones around a shared contract.

## **3. Usability and ergonomics**

### **What is promising**

The current workspace has a sensible central interaction: create a note, write naturally, and add structure as necessary. The empty-state prompt—“A title, a sentence, one detail is enough”—is a good expression of that philosophy. The application already supports different arrangements of notes, including list, grid, map, and timeline-oriented views, with a history rail and editor.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub



That gives Notention a useful foundation: it can start as a notebook and gradually become something more capable as the user adds meaning.

### **Where the experience could go wrong**

The system is conceptually ambitious. It involves ontologies, properties, constraints, matching, strategies, skills, network providers, capabilities, and AI-assisted actions. These are useful implementation concepts, but they should not become the user's everyday vocabulary.

A user should not need to understand an ontology to describe a need, or understand Nostr to share something with another person.

I would organize the experience around a small number of familiar tasks:

- **Capture:** write something down, describe what is needed, or record an offer.
- **Understand:** see what the system inferred and correct it.
- **Find:** discover related notes, potential matches, and relevant people.
- **Act:** respond, accept, organize, share, or delegate a task.
- **Follow through:** see what happened and what remains to be done.

The interface should reveal complexity progressively:

1. Start with ordinary language.
2. Extract likely facts and constraints.
3. Display a small number of useful, editable suggestions.
4. Ask for missing information only when it materially improves matching or enables an action.
5. Reveal advanced controls when the person needs them.

For example, someone might write:

> Looking for a quiet two-bedroom apartment near public transit, available in March, under $2,000.

The system could suggest the location, bedrooms, availability, budget, and transit requirements. The user should be able to accept or correct those suggestions without navigating a schema editor.

The distinction between a *fact* and a *constraint* matters: “has two bedrooms” and “must have two bedrooms” are different meanings. Notention's semantic primitives provide a foundation for this distinction.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



### **Matching needs to be explainable**

A matching score alone is insufficient. The interface should explain:

- What matched.
- Which constraints were satisfied.
- Which constraints were not satisfied.
- Which assumptions were inferred.
- Which information is missing.
- Why the result is being shown.

The user should be able to correct an inference directly from the match result. Those corrections can improve the local model without silently changing the meaning of the original note.

The most important UX metric is not the number of properties extracted. It is whether users can express a need, understand the results, and take a useful next step with little effort.

### **Accessibility and adaptation**

The project already has a useful foundation for reusable property widgets and UI primitives. Its later work log also reports axe checks, visual snapshots, and tests for overflow, empty states, and right-to-left layouts.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The next step is to make accessibility part of the generation contract, not simply a test performed after generation. Every generated surface should have defined keyboard behavior, focus management, accessible names, predictable navigation, and responsive behavior.

Adaptation should also preserve familiarity. A mobile layout can be different from a desktop layout, but the same action should not behave differently without a good reason. Strategy selection should adapt presentation, not make the application feel unpredictable.

## **4. System and network architecture**

The repository has a good high-level separation: the semantic core is independent of React and the agent, the UI can run without the agent, and the agent can run headlessly. The CLI and simulator provide additional interfaces to the same underlying system.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub



### **Current architecture**

**User-facing application**

Local-first PWA, note editor, search, views, matching results, settings, and chat

**Semantic core**

Notes, properties, ontology, parsing, inference, matching, privacy gates, skills, and tasks

**Local persistence**

Workspace data and preferences

**Agent service**

MCP tools, browser/API actions, UI bridge

**Nostr**

Publishing, discovery, subscriptions, messaging

**Meshtastic**

Low-bandwidth, long-range mesh communication

Conceptual view of the current layers, not a claim that every connection is mediated through one shared runtime.

The UI's network management hook constructs Nostr and Meshtastic providers, subscribes to incoming notes, and passes received notes into the local note store. Nostr synchronization is exposed through explicit sync operations.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The agent is a separate Express service. It exposes MCP functionality, serves the built UI when available, establishes a WebSocket connection for the UI, and can optionally host a Nostr relay.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



This is a sensible direction for a personal system: the user can work locally, while networking and automation are optional capabilities rather than requirements for basic operation.

### **The biggest architectural issue: privacy is not yet aligned with the ambition**

There is a material distinction between the future protocol design and the current security posture.

The normative protocol document specifies private-by-default behavior, encryption at rest, explicit consent for network publication, immutable signed notes, and deterministic authorization.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



However, the repository's current README explicitly warns that:

- Local storage is not encrypted at rest by default.
- A private note's semantic tags may be hashed, but its body can still be published.
- Private publication should therefore not be treated as confidential publication.&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

  autonull/notention9 · GitHub



This is not a minor implementation detail. The value of a personal semantic workspace depends on users trusting it with sensitive information. A privacy setting that hides some metadata while exposing the note body is not equivalent to end-to-end private sharing.

There are also details in the `NetworkGate` implementation that warrant immediate review:

- A comment describes a `network:transmit` permission, but the implementation checks `network:fetch`.
- When the user confirms transmission of a private note, the function changes its privacy field to `public`.&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

  GitHub



I have not established that every publishing path uses this exact function, so I would treat these as concrete code-review findings rather than proof of a universal runtime behavior.

The intended interaction should be more precise:

**Share this specific information with this specific recipient for this specific purpose.**

It should not silently mean “make the entire note public.”

I would require recipient-specific sharing, field-level disclosure, encrypted payloads, clear audience and expiry information, and a preview of exactly what will leave the device. The default should be to deny transmission when the system cannot establish the applicable policy.

### **Agent security is a separate boundary**

The agent is potentially powerful because it can bridge semantic intent to browser, file, and API operations. The repository describes capability checks and approval mechanisms for automation.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub



That boundary needs to be exceptionally clear. In particular, the HTTP server calls `listen(port)` without an explicit host argument, while logging a `localhost` URL. I would verify the actual bind address and make loopback binding explicit if this service is intended to be local-only. The same review should cover WebSocket origin checks, authentication, request authorization, and exposure of MCP tools.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



A local agent is not automatically safe merely because it runs on the user's machine.

### **Transport strategy**

The network approach should remain modular. Nostr and Meshtastic have different characteristics: one is suited to internet-scale discovery and messaging; the other has severe bandwidth and payload constraints. The README describes these current roles and explicitly identifies several deeper protocol components—including content-addressed notes, sealed envelopes, libp2p bindings, and CRDT synchronization—as not yet complete.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub



I would not make the complete decentralized network the immediate objective. The local experience should be excellent first. Each transport should implement a clear contract for note exchange, identity, synchronization, privacy, and failure handling.

## **5. What the complete system could become**

The interesting opportunity is not simply a better note-taking application, or even a decentralized social network. It is a **personal semantic operating environment**.

A person expresses what they know, what they want, what they can offer, and what they intend to do. The system helps connect those statements to relevant information, people, and actions.

A useful end-to-end example:

1. A person records a need in ordinary language.
2. The semantic engine extracts a candidate set of facts and constraints.
3. The user confirms the important details.
4. The matching engine discovers relevant local or shared offers.
5. The interface explains the matches and any unmet constraints.
6. The user chooses whether to contact someone or take another action.
7. The system creates a traceable transition, such as an acceptance or completion.
8. The result becomes part of the person's own knowledge and history.

This is where the four semantic primitives—facts, constraints, attestations, and transitions—can become powerful. They let a workflow emerge from related notes and explicit actions instead of requiring every domain to be implemented as a completely separate application.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



The application could support personal knowledge, projects, local communities, services, buying and selling, resource sharing, coordination, and eventually more involved economic or collaborative processes.

But the user should encounter these as useful tasks, not as a universal ontology editor.

## **6. The architecture I would aim for**

The most valuable step is to make semantic understanding, UI generation, and action authorization parts of one coherent pipeline.

**1. Human intent**

Text, speech, notes, imported information, or direct actions

**2. Semantic interpretation**

Ontology, typed properties, facts, constraints, confidence, provenance

**3. UISG orchestration and strategy resolution**

User intent → capability → flow → step → surface, with device, role, and context

**4. Typed UI plan**

Layout, components, properties, bindings, validation, accessible behavior, visibility, and permitted actions

**5. Deterministic renderer**

Allowlisted components, design tokens, responsive rules, and native application behavior

**6. User action and authorization**

Capability checks, policy validation, preview, confirmation, and reversible operations

**7. Local data and event history**

Durable changes, provenance, transitions, audit trail, and synchronization state

**Local**

Offline work

**Network**

Peer exchange

**Agent**

Authorized actions

### **The UI plan is the missing center**

I would introduce a versioned, declarative UI plan between UISG and the renderer.

It should express more than a component name and a set of props. It should include:

- A hierarchy of surfaces, regions, and components.
- Typed data bindings and validation rules.
- Loading, empty, error, and success states.
- Responsive and accessibility behavior.
- User role and visibility requirements.
- Available actions and their authorization requirements.
- Risk, reversibility, and confirmation behavior.
- Provenance: why a field or interaction exists and which semantic rule produced it.

The renderer should only understand a controlled registry of trusted components. A UI plan should be validated before rendering. An ontology or plugin may describe a new type or propose a new component, but it should not be able to inject arbitrary JavaScript into the running interface.

This is particularly important in a system that accepts network content and user-defined skills. The protocol's own UI contract already points in this direction: unknown properties should degrade safely, machine-generated content should be labelled, remote code should not execute, and sensitive actions should be gated.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



### **Where AI belongs**

AI should help interpret, propose, and explain.

It can propose:

- A property schema for a new domain.
- A better flow for a particular task.
- A new presentation strategy.
- A variant of a surface.
- A candidate automation skill.

But AI should not independently authorize actions, decide that private data can be shared, or produce unrestricted code that runs in the interface.

The repository's own protocol principle—language models advise while deterministic validation and user consent authorize—is the right boundary.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



## **7. How to get there**

I would proceed in this order.

### **Priority 1 — Make the existing product trustworthy**

Before expanding the vision, close the privacy and security gaps:

- Encrypt sensitive local data at rest, including backups, with a coherent key-management and recovery strategy.
- Implement actual sealed private sharing rather than relying on hashed metadata.
- Make sharing recipient-specific, explicit, and reversible where possible.
- Review every route through the network privacy gate.
- Correct the capability-name discrepancy and remove implicit promotion of private notes to public.
- Verify loopback binding and authentication for the local agent service.
- Define and test the threat model for plugins, skills, remote content, and agent tools.

I would treat this as a release gate, not a later infrastructure improvement.

### **Priority 2 — Choose the first product loop**

The system needs one exceptionally good, repeatable user journey. My suggested starting point is:

**Express a need → structure it → find relevant matches → understand the matches → respond.**

This exercises the semantic core, UI, matching, and action system without requiring the entire decentralized coordination protocol.

Measure the actual experience: time to first useful match, comprehension, correction rate, match relevance, successful follow-through, and whether users understand what is private or shared.

This is especially important because the repository reports that comprehension, match relevance, friction, and time-to-first-match are instrumented, but that real sessions had not yet been recorded in the cited implementation-status document.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

autonull/notention9 · GitHub



### **Priority 3 — Unify the UI architecture**

Do not rewrite the interface all at once.

Instead:

1. Make the ontology, StrategySystem, UISG, and renderer agree on shared types and IDs.
2. Define the typed UI plan and a stable component registry.
3. Choose one real workflow as the first complete generated interface.
4. Generate its UI, tests, journey, accessibility checks, and instrumentation from the same declarations.
5. Compare it against the current hand-built version with actual users.
6. Migrate additional workflows only after the generated version is at least as usable.

Keep the current hand-built application as the reference implementation until that parity is demonstrated.

### **Priority 4 — Make UISG part of runtime orchestration**

UISG should eventually describe the actual supported interaction model, not merely document it.

The flow graph should connect to real action contracts. Predicates should use the same semantic rules as the application. Effects should map to real authorized operations. The renderer should consume validated surface definitions and resolve the appropriate strategy for the current context.

This would allow one graph to drive:

- Runtime UI composition.
- Navigation and task flow.
- Validation and policy checks.
- Playwright journeys.
- Accessibility tests.
- Documentation.
- Product telemetry.
- Controlled experiments.

That is a much more valuable outcome than generating isolated React files.

### **Priority 5 — Optimize with real evidence**

UISG's matrix, variant, and decision machinery could become a real product-improvement loop. But synthetic journey success is not sufficient for promoting a UI. The reported generated-versus-hand-built comparison is an early measurement, not a user-experience verdict.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://raw.githubusercontent.com\&sz=32)

GitHub



Use real-world outcomes and impose non-negotiable constraints: a variant cannot be promoted if it weakens accessibility, privacy, or action safety, even if it reduces clicks.

### **Priority 6 — Expand the network after the local experience is strong**

Develop the transport-neutral model, sealed sharing, identity, synchronization, offline reconciliation, and peer trust. Then expand the transport options.

The goal should be interoperability and useful coordination, not maximizing the number of protocols or network features. The existing project already has a meaningful start with Nostr and Meshtastic; it does not need to complete every future protocol before proving the local product.

## **8. What I would avoid**

There are several tempting directions I would resist:

- **Do not make the UI entirely AI-generated.** Use a bounded declarative language and trusted renderer.
- **Do not turn UISG into a second application framework.** Keep it as the shared interaction and orchestration model.
- **Do not replace every hand-built component.** Generate repeatable compositions; retain custom components where they provide real value.
- **Do not build the whole decentralized economy first.** Prove a useful single-user workflow and then add sharing.
- **Do not optimize for graph size, generated component count, or test count.** Optimize for user outcomes.
- **Do not treat hashed semantic tags as private data protection.** Protect the content itself.

## **Final assessment**

The repository has a strong conceptual center: **semantic notes as the common substrate for knowledge, matching, workflows, and coordination**.

Its most distinctive technical opportunity is the combination of:

- An ontology that gives notes structured meaning.
- Matching that reasons over properties and constraints.
- UISG that models user intent and interaction.
- Strategy resolution that can adapt presentation.
- An agent that can perform authorized work.
- A local-first network architecture that can extend the system beyond one device.

But the next major advance should not be another feature or another abstraction. It should be integration.

The most consequential milestone would be one complete, secure, genuinely useful workflow in which a user expresses an intention naturally, the semantic engine understands it, UISG determines the right interaction, a deterministic renderer presents it, the matching engine produces explainable results, and an authorized action can be taken—all while the user retains control over their data.

That would demonstrate the complete architecture in miniature. It would also create the foundation for expanding the system without making its everyday interface more complicated.

*Review scope:* This is a source and documentation review of the repository, not a local build, execution, penetration test, or independent validation of the reported test results. The cited status documents are project-authored, and implementation claims should be verified against the running application before release decisions.

