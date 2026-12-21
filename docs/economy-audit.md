# Economy audit

## Reproduce the checks

Run `node --test tests/economy.cjs` from the game directory for six focused checks. Run `EMPIRE_SCENARIOS=1 node --test tests/economy.cjs` in a POSIX shell to include four full simulations. All ten checks passed.

The accounting test checks 1,080 successive one-second settlements, including 270 winter seconds and a save at second 482. It isolates the treasury from deliveries and loot. Food must reconcile to production minus demand plus 3 per meal, city gold to income plus 2 per export, and personal gold to taxes minus wages. A 40-gold gift must debit one balance and credit the other. The allowed rounding error is below 0.0000001 per balance.

## Observed outcomes

All runs used seed 574, normal difficulty, a 1× map and no volcanoes, independent castles or Viking tribes. Starting workers kept their assigned jobs. The player gave no further orders. The first three matches used Free build for two years, with faster workshop production. Conquest ran until a manor fell. Strategic stores stayed finite and nonnegative throughout.

| Player and starting conditions | Game seconds | Final food | City gold | Population | Meals | Exports |
|---|---:|---:|---:|---:|---:|---:|
| France, Valley, I | 1,080 | 3,546.04 | 2,681.12 | 15 | 179 | 132 |
| Germany / Austria, Crag, VIII, winter | 1,080 | 3,296.48 | 3,896.92 | 29 | 179 | 132 |
| Vikings, Alpine, I, citadel | 1,080 | 1.16 | 3,879.87 | 38 | 179 | 132 |
| France, Valley, I, citadel against Egypt | 326.4 | 1,613.06 | 1,197.32 | 12 | 52 | 35 |

The Viking citadel had only 49.06 food entering its second winter. Automatic recruitment increased population from 23 to 38 while the settlement still had one farm. The settlement missed 121 seconds of rations, with no deaths from hunger. A hunting camp or sheep farm can help cover winter demand. The other scenarios had no shortages. In Conquest, Egypt destroyed the French manor while France still held a large reserve. One seed with no player intervention cannot establish faction balance.

## Corrections

- A farm could accept mill research, and a repeated order could double the Sharper sickles bonus from 14% to 28%. The queue now checks the same eligibility as the menu and rejects stale buildings, duplicate research and invalid refunds.
- An eight-second research order took 8.1 seconds. Rain pushed a quoted 20-second potato harvest to 21 seconds. The deadlines now tolerate floating-point residue.
- Boarding one worker previously reduced tax by 0.08 gold/s and added 0.015 food/s in spare-bed costs. The passenger retains the household, tax and ration through a save.
- Troop research now reaches passengers. Ship upgrades exclude the flat 30 HP per gunner. In a test with two troop and two hull upgrades, a 720 HP longship carrying one gunner ended at 980 HP instead of roughly 1,266. Existing and newly recruited units use the same additive bonuses and wounded units retain their health fraction.
- Heating charges and loyalty effects now start with a completed house. A settlement with no houses consumes no household fuel.

The changes preserve published prices, rates, population limits and save fields. Loading an earlier save leaves previously earned bonuses intact. Correcting a queue deadline can change the timing and result of a battle.
