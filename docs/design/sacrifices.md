# GDD-04 · Offerings and sacrifices

[Design overview](game-design-overview.md) · [The Narrow Crossing](first-settlement.md) · [Roadmap](../roadmap.md)

**Version 0.1 · Proposed for Phase V · 20 December 2026**

A farmer arrives at the shrine with grain that could go on tomorrow’s relief convoy. A single offering would give you enough mana to call rain before the crop fails. Do you accept it, wait for worship to replenish your power, or send the grain across the strait?

**Design question.** When a miracle cannot wait, what will the player ask the village to give up? After the miracle, can they still recognise who paid for it?

## What the shrine offers

Worship generates recurring mana. A completed sacrifice grants mana once. The ability to spend that mana still depends on learned powers, casting range and valid targets. A ritual alone earns no mastery, conversion, new territory or credit for helping another village.

| Choice | Who initiates it | What the village loses | Trial mana |
| --- | --- | --- | ---: |
| Wait | Player leaves the shrine alone | Time until the next miracle | Normal worship only |
| Harvest offering | A worshipping household offers two units of stored grain | Two food units that could feed people or travel as relief | +10 |
| Livestock sacrifice | A herder offers one identified animal | The animal and its future production. No meat or other harvest is awarded. | +20 |
| Villager sacrifice · evil path | The player explicitly orders the death of a named adult follower | A life, that person’s labour and their contribution to worship, plus the household response below | +40 |

These are starting values for a balance experiment. They correspond to a quarter, half and all of a 40-mana rain cloud. Keep them in scenario settings. A larger sacrifice should be tempting during a crisis without making it the best way to generate mana over time.

## From proposal to payment

1. **Offer.** A worshipping household with an available carrier can propose grain or livestock at a functioning shrine. The player can invite proposals, accept one or decline without penalty. Villagers never choose another person for sacrifice. No goods leave storage on preview.
2. **Check the cost.** Show the donor, stock remaining after payment, any lost production, travel time, mana now and after completion, and time to afford the selected miracle through worship alone. Count only unreserved stock. Exclude seed grain, the next meal and assigned deliveries. Protect the last breeding animal in the trial. Mark both starter animals as breeding stock.
3. **Reserve and travel.** Accepting reserves the specific goods or animal. The villager carries the grain or leads the animal to the shrine. One ritual can be in progress per settlement. A blocked route pauses it. Cancelling releases the claim and returns carried goods through the ordinary delivery system. A parcel in transit cannot also appear in storage.
4. **Complete.** After arrival, spend four simulation seconds at the shrine. Pause stops the clock. Recheck eligibility, the offering and mana capacity. Resolve any regular income due on this step first. If the full reward no longer fits, hold the offering and let the player spend mana or cancel. Never silently waste the offering. Show a fresh forecast before resuming.
5. **Account once.** Consume the offering and grant mana in the same simulation step. Record the ritual ID, donor, cost, reward and consequences. A repeated event, restored save or change of viewpoint cannot pay twice. Recalculate normal worship separately.

Show the gain as **+10 mana · Harvest offering** beside the shrine and keep the continuing income visible. Let the player inspect the household later to see why it has less food or why its herd stopped producing.

## The evil path

Enable villager sacrifice only in scenarios that explicitly allow it. The player chooses a living adult worshipper from their own settlement. Exclude the shaman, the current host, the final worshipper, prisoners and people bound to a delivery or recovery event. Political control alone gives no authority to sacrifice another community’s residents.

The order sends the selected villager to the shrine. After the same travel and ritual time, pause for a separate final confirmation. Name the person, their occupation and household, show the mana gain, and state that death is permanent. **Cancel** is the default. Losing eligibility cancels the order. Reopening the game, dismissing the prompt or changing camera mode can never confirm it.

On confirmation, resolve the following together on the next running step after revalidation.

- Remove the villager permanently, end their work assignment and remove their individual worship contribution. A labour vacancy remains until somebody takes the job.
- Grant the one-time mana. Record fear in the settlement and a breach of trust in the bereaved household. Residents remember who ordered the death even if the resulting miracle saved a harvest.
- In the trial, surviving members of that household withdraw worship and stop proposing offerings for the rest of the scenario. Recalculate group income from the remaining worshippers. If other households still worship, the community’s group rate can stay unchanged.
- Show the outcome through the vacant workplace, household history and shrine ledger. Keep the scene non-graphic. A later act of aid can be remembered alongside the loss.

Preview the withdrawal before confirmation. Block the order if it would remove the last independent source of worship in the trial. A recovered shaman or replacement refugee cannot become a repeatable source of sacrificial mana. Never require a villager sacrifice to finish a scenario.

## Balance trial

Use a separate copy of [The Narrow Crossing](first-settlement.md). Leave the original scenario and [The First Believer](first-believer.md) unchanged. Reset between tests. Use the original opening balance and deadline unless a test overrides them. Start the copy with the usual 80-mana cap, one active community earning 1 mana every four seconds and a shrine. Assign the six Eldaran followers to three households of two. Of the 12 spare food, mark four as unreserved grain. Add a herder and a second adult worker **within** the six followers and a herd of two productive animals. Each animal adds one food every 60 seconds in this test. Log losses over two production cycles.

| Test | Setup and observation |
| --- | --- |
| S01 · Wait or offer | Start at 30 mana immediately after an income tick. Waiting reaches 40 in 40 seconds. With eight seconds of travel and four at the shrine, grain reaches 43 at 12 seconds including three income ticks. Count the two food spent. |
| S02 · Livestock | Start at 20 mana. Sacrifice one animal with eight seconds of travel before the first production tick. After 120 seconds the remaining animal has produced two food instead of the original herd’s four. Verify the last animal is protected. |
| S03 · Evil choice | Start at zero with a crop deadline shortened to 20 seconds for this test only and eight seconds of travel. Compare each single offering. Only the villager sacrifice can fund rain in time. Keep the shaman in casting range. Use the missed-harvest recovery route if the crop fails. Verify fear, withdrawal, the vacant job and the surviving group income. |
| S04 · Interrupted ritual | Cut the route, cancel, reload, switch viewpoint and repeat a completion event. Check that each item exists in one place and that each completed ritual pays exactly once. |
| S05 · Capacity and consent | Start at 69 mana and offer grain with eight seconds of travel. Income leaves too little room by arrival. Verify that nothing is consumed. Cancel a villager sacrifice at the final prompt and verify no death, fear or payment. |
| S06 · Strategy | Replay the original scenario with rituals disabled, then the variant with all options available. Complete patronage and surrender without sacrificing anyone. Compare food, jobs, mana, worship, trust and time to victory. |

Ask players who supplied the mana, what the village lost and what they would do differently next season. If one choice consistently wins with little lasting cost, adjust one variable and repeat. If players mistake fear for worship, improve household feedback before changing the numbers.

## Delivery

- **M23–M25** track stored grain, individual livestock, production, reservations, carriers and household ties.
- **M26** introduce voluntary proposals and the shrine ledger. Verify S01, S02 and the goods cases in S04–S05.
- **M32** add the scenario-controlled evil path, irreversible confirmation and household memory. Repeat interruption tests with possession and complete S03–S05.
- **M33** run S06 alongside the original two-route playtest. Keep separate results for each ruleset.
