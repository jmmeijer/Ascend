# The Narrow Crossing

[Home](../../README.md) · [Game concept](../concept/game-concept.md) · [Roadmap](../roadmap.md)

**Scenario design v0.4 · Two-tribe strategy trial · Proposed rules for playtesting**

> Eldara has food but little room to grow. Across the strait, Varak has fertile land and a crop dying of thirst. You have enough mana to save the crop or raise a crossing. What will your neighbours remember you for?

**Design question.** Can a player use the same stretch of seabed to offer help, launch an attack or protect a village, and understand why people respond differently?

This scenario follows the [uninhabited terrain PoC](../functional/terrain-poc.md). It adds people and consequences to the crossing. All counts, timings, costs and combat rules below are trial settings. The [illustrations](../concept/game-concept.md#from-orbit-to-eldara) establish the visual direction. Their counters are illustrative.

This later scenario follows [The First Believer](first-believer.md) in campaign difficulty. Start it independently for balance tests. The shaman’s initial contribution is included in Eldara’s group rate while local followers remain. The recovery rules below take precedence if all worshippers are lost.

## Opening the scenario

Start paused above the western shore. Show the objective **Gain Varak’s patronage or secure its surrender**. Let the player inspect both villages and preview actions before starting the clock. Pause remains available during play.

| Location | Starting state | What the player can discover |
| --- | --- | --- |
| Eldara, west | Shaman, six adult followers, shelter, shrine, storehouse, 12 spare food and 4 wood | Two followers can fight. Committing both leaves the storehouse undefended. |
| Varak, east | Three households, two guards, a storehouse and one failing field | The crop will fail at 120 seconds without rain. Even a saved crop takes time to ripen. |
| Western point | A walkable promontory within 10 seconds of the shaman | The field and the whole shallow channel are within casting range from here. |
| Strait | Two opposing sand spits, no dry route around the globe | The cheapest complete route costs 40 mana. Both sides can use it. |

Use one fixed map for comparison. Before releasing the fixture, verify these distances, costs and paths against the generated terrain. Restart restores the terrain, resources, household memories and clock. Record the seed and generator version with the test results.

## What the player controls

- **Shaman.** Move directly or select a destination. Cast only within the displayed radius. Water does not block a cast. Selecting an unreachable target highlights a valid casting position if one exists. A focus command returns the camera to the shaman.
- **Workers.** Assign gathering, construction or delivery. Villagers choose routes, flee nearby fighting and resume a safe task when danger passes. A pause marker means available for work. “Zzz” means resting. Selecting a person explains their task, political allegiance, worship and most recent reason for changing behaviour.
- **Fighters.** Order either or both to escort, defend, withdraw or seize the storehouse. Crossing with armed units requires a confirmation explaining how Varak will respond. A civilian delivery can cross freely while the villages are at peace. The shaman alone counts as a civilian.
- **Settlement.** One uninterrupted 20-second gathering trip adds 2 spare food or 1 wood. Spare food is surplus after local meals. A carrier leaves the storehouse only when a safe route is open and takes one parcel of 4 food per delivery. Reserve it on departure and credit it only on arrival. Return an undelivered parcel to Eldara when the carrier gets home.

For timing tests, allow 20 seconds for an uninterrupted one-way journey between storehouses on the shortest route. Each baseline terrain edit takes 2 seconds. Rain takes effect immediately. The shaman must accompany the fighters to the objective to grant support.

Begin with gathering and existing buildings. Once both routes work, test construction by spending 4 wood to prepare a field on level ground after learning cultivation. Population growth and a wider technology tree can wait.

## Miracles and the land

Start with **40 of 80 mana**. Each four seconds of play, gain 1 mana if any Eldaran worshipper remains and 1 additional mana if any Varak household worships you. Show income sources and time until the selected miracle is affordable. These rates let the player recover from a wasted cast, at the price of losing time.

| Action | Rule | Feedback |
| --- | --- | --- |
| Rain | Spend 40 mana on one patch. Rain on Varak’s field before 120 seconds saves the crop. | Show the deadline, affected field and expected harvest. The first rescue unlocks wider rainfall for the next field trial. Empty-water casts earn no mastery. |
| Raise or lower | Charge in proportion to displaced volume. Calibrate the shortest crossing as four equal 10-mana edits. Smaller edits are allowed. | Preview cost, slope and the dry route. Warn before opening access in either direction or stranding a group. |
| Commit an edit | Reject an unaffordable or out-of-range stroke before changing terrain. Only the shallow channel is editable in this trial. | Mark the boundary explicitly. Show the changed shoreline and update paths immediately. |

A route requires continuous dry ground with a walkable slope. A ridge can emerge above water and still be too steep. Show the first impassable section. For this trial, limit local casting to terrain and rain. Wider terraforming, building damage and hostile divine resistance are later experiments.

**When a path disappears**, stop affected orders and recalculate. People on newly submerged ground move to the nearest safe bank, preferring their previous bank on a tie. People already on dry ground stay on their side. A stranded carrier retains the parcel. Show who is waiting and resume when a safe path returns. The shaman can rebuild from either shore.

## How Varak responds

Track three things separately. **Control** determines who gives orders. **Worship** determines who generates mana. **Trust** determines whether households are willing to accept patronage. Show each household’s reasons in plain language. Keep earlier events visible after a change of allegiance.

| Event | Consequence |
| --- | --- |
| The player saves the field | The farming household starts worshipping. Record one act of aid. The village still needs food until harvest. |
| A parcel reaches Varak | Record one act of aid. The first delivery wins the support of the storekeepers. A second delivery wins the remaining households even after a failed crop. Further deliveries repair trust without counting the same household twice. |
| The crop fails | The farmers ask for food. When the clock reaches 180 seconds without aid, Varak dispatches both guards on a single raid if a route exists, otherwise they wait at the shore. Aid before departure cancels the raid. |
| Eldara sends fighters into Varak | Residents flee the contested area. Record one breach of trust per incursion. Hold deliveries outside danger. Withdrawing all fighters ends the incursion. |
| The raid reaches Eldara | If unopposed, raiders take up to 4 spare food and return. A cut crossing can delay their return. The raid ends when they return or retreat. A tie on Eldara’s side makes the raiders withdraw after 10 seconds. Raiders stuck on the wrong side accept a truce when offered a parcel in person. They stand down and return when a route reopens. Count that parcel once as aid. |

**Voluntary patronage.** Varak accepts once it has received at least one parcel and total acts of aid reach two plus the number of breaches of trust. At least one household must worship, and fighting and incursions must have ended. Show the outstanding need in the village panel. Varak retains its own leadership. A raid followed by relief stays in living memory.

**Surrender.** For the first trial, resolve combat by counting present fighters. Each fighter or guard counts as one. A present shaman supporting Eldara adds one while at least one friendly fighter is present. The smaller force retreats after 5 seconds of disadvantage. A tie stalls the advance. Retreating units regroup at their home shelter or designated fallback point for 30 seconds. Show strength and the reason for retreat.

Guards retreat to a fallback point away from the storehouse. A retreating unit stays out of combat even if its return path is cut. Start its regroup timer on arrival.

Hold Varak’s storehouse with at least one fighter for 20 uninterrupted seconds while no defending guard contests it. Reset the timer on withdrawal or renewed resistance. Surrender transfers political control immediately. Existing worship persists, and no new worshippers are awarded. Show fear among affected households and the mana income actually gained. Occupation grants access to the eastern plain without spending food on relief.

## Victory, recovery and defeat

On victory, pause and show the crossing, control of Varak, worshipping households, losses and the events residents remember. Let the player inspect individual reactions, then restart on the same map.

The first combat trial uses retreats. Test the following loss states by setting up each state directly before adding lethal combat.

| State | Recovery |
| --- | --- |
| Shaman lost, worshippers remain | After 30 seconds, surviving worshippers restore the shaman at Eldara’s shrine without a mana charge. Keep the shrine available throughout this trial. |
| Shaman alive, no worshippers | The shaman can call one surviving Eldaran back to worship at no cost. If none survive, an arriving refugee answers the call. Make the action available on either shore. |
| Shaman and final worshipper both lost | End the scenario and offer a same-map restart. |

Resolve simultaneous losses before checking recovery. A failed crop, an empty mana reserve or a severed path alone never ends the scenario.

## Paper walkthroughs

These examples use the proposed values, whole four-second income ticks and an immediate start with no time spent in menus. They check feasibility. Actual travel times, difficulty and enjoyment still need playtesting.

| Opening | Expected sequence |
| --- | --- |
| Save the field | Reach the point and cast by 10 s. Two home ticks leave 2 mana after rain. Nineteen combined ticks bring mana back to 40 at 84 s. Finish the crossing by 92 s and send a parcel. Arrival by 112 s gives two acts of aid and voluntary patronage. |
| Seize the storehouse | Begin raising from the point at 10 s. Finish by 18 s. With the party assembled at home and the shaman joining en route, reach the storehouse by 38 s. Three strength beats two. If the guards withdraw at 43 s, the hold ends at 63 s, before they can regroup. |
| Miss the field | Waste 40 mana at the start. The crop fails at 120 s. At 160 s, income has restored 40 mana. A crossing completed at 168 s allows a raid at 180 s before the earliest new delivery from the storehouse at 188 s. Defend at home, then deliver two parcels. |

## Playtest plan

Keep shrine sacrifices disabled for the opening balance, walkthroughs and baseline tests below. Run the [offerings and sacrifices variant](sacrifices.md#balance-trial) separately using the same map. Record whether the cost of a ritual changes the choice between aid and conquest.

First give a new player only the opening objective. Observe their first intervention and ask what they expected to happen. Save route-specific instructions for a second run. Record elapsed simulation time, actions, first point of confusion and the player’s explanation of the outcome.

| Check | Evidence to collect |
| --- | --- |
| Discovery | Can the player find the endangered field and a casting position without help? |
| Trade-off | Before committing, can they predict who may use a raised crossing and what delaying rain risks? |
| Patronage | Save the field, raise a route and deliver food. Verify that Varak still governs itself. |
| Conquest | Send both fighters with the shaman. Verify that surrender alone produces no worship. |
| Mixed approach | Enter with fighters, withdraw and send aid. Verify that the incursion still affects trust and that peace remains achievable. |
| Recovery | Waste the opening rain, wait for the shortage, cut a route during delivery and restore it. Check for duplicate food, stranded people and stalled orders. |
| Defence | Let the guards depart, then sever the crossing before they arrive. Observe which supply routes also close. |
| Unplanned solutions | Record unexpected successes and ask how the player discovered them. Preserve alternatives that respect the rules. |

Compare time to victory, food spent or lost, worship gained and exposure to retaliation. If one strategy consistently wins sooner with fewer costs and equal support, change one variable and repeat. If players confuse surrender with worship, review the outcome feedback before changing the underlying rules.

[Return to the game concept](../concept/game-concept.md#the-narrow-crossing)
