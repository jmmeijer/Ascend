# Level 1 · The First Believer

[Home](../../README.md) · [World design](world-generation.md) · [Design overview](game-design-overview.md)

**Scenario v0.1 · Campaign opening · 20 December 2026**

> “You asked me for rain. Let me show you how to call it.”

A mortal shaman prays to one member of the Council of Gods. The patron grants a single gift, the ability to call a small rain cloud. The shaman is the first believer. By the end of the lesson, one other person has chosen to follow them.

**One player objective · Bring rain to the wilting crop.** The player needs to make one successful cast. No movement, menus, construction, combat or religious management are required.

## What happens on screen

| Moment | What the player sees and does | What changes |
| --- | --- | --- |
| Awakening | A shaman kneels beside a farmer and a patch of drooping plants. The patron’s line can be skipped. | Personal devotion starts generating mana automatically. The source is labelled “Shaman”. |
| First choice | The rain symbol fills. Select it and point at the field, or tap the symbol and then the field. | Show the cloud footprint and cost before spending. Snap near misses to the field. |
| Miracle | Rain darkens the soil, stems straighten and new leaves unfurl. | Deduct the cost once. The farmer watches the change and approaches the shaman. |
| Conversion | The farmer offers a small sheaf. A message explains “The farmer follows you because you saved the crop.” | The believer count rises from one to two. Show both sources of mana and highlight the increase. |
| Completion | Leave the restored field and the new income visible. Offer Continue and Replay. | Complete after the farmer joins and the new income is displayed. No second cast is required. |

The farmer follows the shaman as the local bearer of the patron’s gift. Whether that relationship eventually becomes direct worship of the ascending mortal remains a campaign question. The player does not need to understand the council’s politics to finish this level.

## Trial settings

| Setting | Initial value |
| --- | ---: |
| Mana at start / capacity | 0 / 20 |
| Shaman’s contribution | 0.5 mana per second |
| Small rain cloud | 5 mana |
| Farmer’s contribution after conversion | 0.2 mana per second |

With uninterrupted simulation, the first cloud is ready after 10 seconds. After conversion, a fresh reserve of 5 mana takes about 7.1 seconds to earn at 0.7 per second. Show the rate even if the reserve is already full. Adjust these values if the opening feels like waiting.

## Keep the first lesson forgiving

- The tiny world is safe and temperate. The crop stays wilted until helped. There is no timer, hostile tribe, hunger penalty or defeat.
- The field starts within reach. If the player explores, a field marker returns the camera to the lesson. Moving the camera never moves the shaman.
- A tap outside the field cancels the preview without cost. If the player tries too early, show the remaining wait. After a short hesitation with a ready cloud, gently highlight the rain symbol and field in sequence.
- The farmer is guaranteed to witness the rescue. Repeated inputs during the animation cannot charge twice, create another convert or award mastery twice.
- Keep the starting cloud available throughout this lesson. Patron disapproval and withdrawal of gifts belong to later design work.

## Playtest

Observe a first-time player without explaining the controls. Record the time from the cloud becoming ready to the first successful cast, any accidental inputs and whether a hint appeared. After the farmer joins, ask “What changed?” and “Where did the power for the first cloud come from?”

The lesson succeeds when the player can explain why the next cloud charges faster. If they credit a timer or an automatic level-up, replay the income change beside the farmer before introducing another mechanic.

[The Narrow Crossing](first-settlement.md) later revisits the same miracle under pressure. Its fixed starting balance and group-based income are separate test settings. Do not import its countdown, enemy or starting reserve into this lesson.
