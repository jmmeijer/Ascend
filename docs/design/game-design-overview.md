# GDD-00 · Ascend game design overview

[Home](../../README.md) · [Game concept](../concept/game-concept.md) · [Roadmap](../roadmap.md)

**Version 0.8 · Design draft · 21 December 2026**

Ascend is a single-player browser strategy game. You begin as a mortal shaman whose own devotion powers a gift from a patron deity. Your people can solve problems for themselves. You decide when to lead them, when to spend mana changing their world and when to let them live with the consequences.

**The first strategic question is whether to finish a crossing.** One more strip of dry ground would let a carrier reach a hungry village. It would also let that village send fighters back. Before committing, the player should understand both possibilities. What the neighbours actually do depends on what they need and how they have been treated.

## What this document governs

The [concept](../concept/game-concept.md#five-design-pillars) explains the intended experience. This overview defines the shared rules that connect systems. [The Narrow Crossing](first-settlement.md) supplies a particular map, opening balance, opponent behaviour and end conditions. Its trial values can change without rewriting the game’s general rules.

| Stage | Player question | Scope |
| --- | --- | --- |
| Terrain PoC | Can I find a strait, reshape it and recognise it again from orbit? | One uninhabited globe, free sculpting, finite water that moves through breaches. No victory condition. |
| [Campaign opening](first-believer.md) | Can I help a farmer with one small cloud? | One shaman, one gift, a guaranteed witness and no danger. |
| The Narrow Crossing | Can I help or overpower my neighbours and explain the consequences? | Two tribes, a controllable shaman, local miracles, household reactions, deliveries and conflict. |
| Campaign direction | What survives when my people outgrow their dependence on me? | Later experiments with generations, new ages and travel between worlds. |

The rules below describe The Narrow Crossing unless a different stage is named. The [terrain acceptance checks](../functional/terrain-poc.md#acceptance-checks) define the first build.

## Divine power and rank

The shaman begins as a believer in an existing god. A patron grants access to rain. Personal devotion supplies the first mana, and new followers can contribute more. The [opening lesson](first-believer.md) uses individual contributions. The later crossing experiment groups contributions by community. Use each scenario’s income rules once.

Track the source of a gift, the ability to pay for it and recognition by the Council of Gods separately. A mortal can gain followers without gaining a seat. The long-term proposal is that a candidate gradually learns to sustain borrowed powers independently. The conditions for independence and admission to the council remain open.

## The recurring decision

1. **Observe.** Find a need and its deadline. Inspect the field to see whether rain can still save it. Inspect the storehouse to see what Eldara can spare.
2. **Choose who acts.** Move the shaman, give a group an order, assign work or wait. Waiting gives worshippers time to generate mana while Varak’s crop continues to dry out.
3. **Preview the cost.** Show where the action can take effect, what it consumes and who gains or loses access. Leave the player free to cancel.
4. **Commit.** Apply the action once. Update the landscape, routes and affected orders. Let people respond according to their circumstances.
5. **Read the result.** Show the change where it happened. Let the player inspect a person or settlement to see why work stopped, worship began or a raid departed. That response creates the next decision.

### How the systems interact

```mermaid
flowchart TD
    A["Worshippers generate mana"] --> B{"Spend mana"}
    B --> C["Rain saves a field"]
    B --> D["Raise or cut a crossing"]
    D --> E{"Route usable by this group?"}
    E -->|Yes| F["Carriers or fighters can cross"]
    E -->|No| G["Affected orders pause"]
    G --> H["Route or danger changes"]
    H --> E
    C --> I["Households react"]
    F --> I
    I --> J["Worship may change"]
    J --> A
    F --> K["Fighters may force surrender"]
    K --> L["Political control changes"]
```

A fighter can cross ground that a civilian considers unsafe. Both use the same geography. A carrier also checks for danger. If the route is dry but the carrier refuses it, show the threat on the route.

## Who controls what?

| Player action | What remains autonomous | What the player must see |
| --- | --- | --- |
| Move the shaman and target a miracle | The shaman follows a valid route to a chosen destination | Current position, casting radius and a reachable alternative when the target is too far away |
| Assign gathering or delivery | Workers choose paths, flee danger and resume safe work | Current task, reason for waiting and the location of any cargo |
| Lead fighters or order a withdrawal | Fighters resolve opposition and retreat under the scenario rules | Which side has the advantage, who is contesting the objective and what breaks a hold |
| Offer relief or occupy a storehouse | Households decide whom to worship. Leadership may surrender. | What each group remembers and who now governs the village |

Inspection is always distinct from intervention. Moving the camera across the strait does not move the shaman or extend casting range. Returning to the overview preserves the world and pending orders. In The Narrow Crossing, pausing stops simulation time, including mana income, travel and deadlines. Inspection and previews remain available.

## Rules shared between systems

### Terrain, routes and orders

The terrain PoC offers raise, lower, flatten and smooth. The Narrow Crossing grants the shaman raise and lower within the trial channel. Access to a tool in the playground does not grant the corresponding miracle in a scenario.

A dry strip is a potential route. Its width and slope must also suit the traveller. Opening a route changes access for both tribes. Closing it affects both tribes, including the player’s own returning party.

| When this happens | Expected result |
| --- | --- |
| A player previews a stroke and cancels | No terrain changes, mana expenditure or reactions. |
| A proposed edit becomes invalid before commitment | Recheck range, cost and permitted area. Explain the failed condition and leave the world unchanged. |
| A completed edit closes a route | Recalculate affected paths. Move anyone on submerged ground to safety under the scenario rule. Show who is stranded. |
| A carrier is cut off | Keep the parcel with the carrier. Credit it once on delivery or return it once on reaching home. |
| A path reopens | Recheck danger and the original destination. Resume a valid waiting order unless the player replaced it. |

**Example.** Taro leaves Eldara with a parcel. The player cuts the crossing behind him. If he can still reach Varak safely, he finishes the delivery. If he cannot get back, his new problem is the return trip. A severed path home should never undo an accepted delivery.

### People, power and allegiance

| Term | Meaning in play |
| --- | --- |
| Faction | The political group a person belongs to. |
| Control | Who governs a settlement and can direct its resources. |
| Worship | A commitment to a deity that contributes to mana income under the scenario rules. |
| Faith | The devotion believers place in a divine power. It can generate mana through worship. |
| Mana | The spendable reserve available for miracles. Show its balance separately from its income. |
| Sacrifice | A one-time mana gain when an offering is consumed at a shrine. Show the cost, who paid it and any change to future worship separately. |
| Trust | How previous help and harm affect willingness to accept patronage. |
| Fear | A reaction to danger or coercion. In The Narrow Crossing it can explain flight without changing worship. |
| Patronage | A settlement voluntarily accepts the player as its deity while keeping local leadership. |
| Surrender | Leadership yields political control. Existing religious commitments persist. |

The settlement panel should answer three separate questions. **Who governs here? Who worships me? What happened to change their minds?** In The Narrow Crossing, a household can worship before the village accepts patronage. A hostile occupation can succeed without generating any additional mana.

Start with visible event history and the scenario’s aid and incursion rules. A universal morality score remains an open question. Preserve the memory of both a raid and a later rescue.

### Offerings and sacrifices

In enabled scenarios, households can offer harvested crops or livestock. The player can accept, decline or wait for worship. The evil path allows a deliberate order to sacrifice a named adult follower. A family can withdraw worship while remaining loyal to its village. Fear grants no automatic devotion. See [GDD-04](sacrifices.md) for the shrine, consequences and balance trial.

### Progression

| Track | First evidence of progress | Later design question |
| --- | --- | --- |
| Character | Lead a group personally and see the effect of the shaman’s presence. | Which duties can be entrusted to champions as divine reach grows? |
| Divine mastery | Saving an endangered crop unlocks wider rain for a later trial. Empty casts grant nothing. | When would the player still prefer a precise cloud after learning to summon a storm? |
| Civilisation | Test cultivation and field construction after both victory routes work. | How does reliable irrigation change the need for miracles? |
| Mortal magic | Outside The Narrow Crossing. | What can people learn without divine assistance? |

Keep learned capabilities separate from the resources needed to use them. The proposed campaign carries knowledge between planets while local worship determines casting power. Test that proposal when a second world exists.

## Navigation and feedback

The [illustrated sequence](../concept/game-concept.md#from-orbit-to-eldara) follows the player from choosing a planet to raising land. Divine intervention is an action available at a useful viewing distance, so targeting a miracle should preserve the player’s bearings.

| View | What should be readable |
| --- | --- |
| Celestial, later campaign | Which worlds are accessible and why a destination matters |
| Planetary | Coastlines and landmarks first. Later, separate overlays for control and worship |
| Regional | Crossings, resources, threats and the route an order would take |
| Settlement | Tasks, needs and individual reactions. Distinguish resting “Zzz” from idle and available. |
| Direct character control | Who is under control, where they can act and how to return to the wider view |

Use shape and text alongside colour. At regional scale, show that a delivery has stalled. At settlement scale, reveal the carrier, parcel and reason. Keep the same event identifiable across both views.

### First-person possession

[Concept art 06](../concept/game-concept.md#from-orbit-to-eldara) shows the proposed view through the shaman’s eyes. Possession gives the player direct movement and interaction through a selected character. Zooming close never triggers it automatically.

| Step | Proposed behaviour |
| --- | --- |
| Enter | Select the shaman or an eligible follower and choose **Possess**. Identify the host and available actions before switching to eye level. |
| Act | Move, look and interact from the host’s position. Use the same reach, terrain, cargo and mana rules as in the strategic view. A carrier keeps their parcel. Entering a carrier does not grant the shaman’s rain ability. |
| Leave | **Leave body** returns to the strategic camera centred on the host. Cancel any unconfirmed action. Resume the previous task if still valid, otherwise show why it stopped. |
| Lose the host | Return to the last known position, clear targeting and apply the scenario’s normal loss or recovery rules. |

Test the same rescue from both perspectives. Count one mana deduction and one conversion per successful rescue, even if the player leaves during the rain. Check that switching out halfway through a delivery preserves the parcel. [GDD-02](world-navigation.md#interaction-and-possession) proposes a limited trial. Campaign eligibility, costs and unlocks remain open. Neither the terrain PoC nor Level 1 requires possession.

### What the player can know

The [minimap](world-navigation.md#the-adaptive-minimap) and the main view share one knowledge state. In the terrain playground all geography is visible. In a campaign, unexplored ground hides settlements and resources. Previously visited land shows its last observed coastline, with a stale indication. A moving enemy disappears when observation ends. Only a deliberately tracked, still-known target can produce a directional cue.

Temples, watchtowers or a temporary vision miracle could extend observation. These are progression options to test. Every player starts with orientation, navigation and a route back to their shaman. Expiring vision removes live detail from the map, marker lists and alerts together.

Large miracles can briefly use the [live world as a cinematic](terrain-manipulation.md#live-miracle-presentation). The player can skip the shot while the world continues to respond. Keep the first rain and ordinary terrain work interactive. [Navigation requirements](../functional/navigation.md#miracle-presentation) cover interruption and return.

## Outcomes and recovery

Scenarios define victory and defeat. The Narrow Crossing treats voluntary patronage and surrender as separate victories. On either outcome, let the player inspect control, worship, food and remembered events before restarting. The terrain PoC has no loss state.

For each new scenario, trace a wasted intervention, a blocked route and loss of the player’s source of power. Each case needs a visible recovery action or a clear ending. [Recovery rules for The Narrow Crossing](first-settlement.md#victory-recovery-and-defeat) include trial states for future lethal combat. In the draft rules, defeated fighters retreat.

## What to test next

| Test | Evidence to collect | Reconsider if it fails |
| --- | --- | --- |
| Find the same beach after orbiting | Where the player loses orientation and which landmarks they use | Camera focus, heading and landmark visibility |
| Raise and reopen the channel | Whether a player can predict the next stroke and spot the last gap | Brush preview, shoreline contrast and scale |
| Cut a route during delivery | Where the player expects the parcel to be and what they do next | Route warnings, cargo ownership and waiting orders |
| Compare the two victories | Whether the player can explain who governs Varak and why mana income changed | Household feedback and the outcome summary |

Run the first two tests in the terrain PoC. Save the rest for the [scenario playtest](first-settlement.md#playtest-plan). No playtest results have been recorded yet.

## Design modules

| Module | Decision it should resolve |
| --- | --- |
| [GDD-01 · World generation and planetary systems](world-generation.md) | What scale, landmarks and shore geometry make a generated world worth exploring and editing? |
| [GDD-02 · Camera, navigation and player interaction](world-navigation.md) | How does a player move between globe and beach without losing a target or editing accidentally? |
| [GDD-03 · Terrain manipulation and environmental systems](terrain-manipulation.md) | How do brush size, slope and coastline feedback make the result of a stroke predictable? |
| [GDD-04 · Offerings and sacrifices](sacrifices.md) | When is immediate mana worth giving up food, future production or a follower’s life? |

Keep rendering and storage decisions in the [technical design](../technical/world-model.md). Record control bindings and measurable acceptance checks in the [functional design](../functional/terrain-poc.md). Add a new gameplay rule here only when more than one system needs to agree on it.
