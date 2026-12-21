# Battlements · Empire Skirmish 2.14.0

[Download the game](https://github.com/iv-collab/Osdf/releases/tag/v2.14.0) · [Field guide](field-guide.txt) · [Town planning](town-planning.md)

## Shelter the ruler after Epoch III

The **Royal refuge** unlocks at the **start of Era IV**. Ordinary castles keep their Era III requirement. Kings, queens and city rulers have **700 base HP**. Loading an older match preserves the fraction of health remaining.

![The Royal refuge, vacant and occupied](royal-refuge.png)

1. Choose **Build → Defence → Royal refuge**. Allow **6 × 6 m** with a clear approach to the steps. Construction costs **100 wood, 300 stone and 75 gold**. A finished refuge has 3,500 base HP.
2. Select the completed building and choose **Shelter**, or select the ruler and order them to the refuge. Guard the approach. The ruler must reach the door before protection begins.
3. Look for the lit windows, banners and stair runner. **K** finds the sheltered ruler. Choose **Leave** on the building to return to the field and use royal powers. If the refuge falls, the ruler emerges and can be attacked again.

A sheltered ruler still consumes food. Keep a reserve if you enabled starvation deaths for heroes and rulers.

### If the ruler dies

Outside Regicide, the court rolls a single loss of **20% to 35%** and displays it until you appoint a successor under **Court → Household**. Saving and loading keeps that roll. The loss applies to tax receipts and new economic income, including production, deliveries and trade routes. Existing stock, loot, refunds, wages and rations keep their value.

For example, with a 25% loss, a town producing 100 food and eating 40 food per minute receives 75 food and keeps 35 each minute. In **Regicide**, losing the ruler still ends that side’s match immediately.

## Use all hero powers from the right side

![The hero panel alongside a selected army](hero-skills.jpg)

Choose **Army** to open the panel with your forces selected. To keep an existing selection, use **Skills** next to Army or press **Shift + H**. Tap or click a power to activate it from the hero’s current position. The camera stays where you left it.

| Hero | Signature power | Range |
| --- | --- | --- |
| Aveline | Rally increases nearby allies’ attack | 12 m |
| Ostap | Bulwark reduces damage to nearby troops | 10 m |
| Mira | Volley requires an enemy in range | 16 m |
| Dorian | Dawn Guard heals and strengthens nearby allies | 8 m |

A green dot marks an active effect. The countdown gives seconds until the next use. On a phone, use the [touch panel](hero-skills-touch.jpg) and scroll to reach equipped talents, ranged abilities and carried stones. **Heroes** opens the Hall of Glory for recruitment and recall.

## Build and refit a defensive line

![Selecting a gate between stone towers](battlements.jpg)

Choose **Build → Defence → Stone wall** and set two endpoints **4–68 m** apart. The plan divides the line into equal sections, normally about **5.6 m** long. A straight stone wall is **2.4 m** wide and its walk is **3.25 m** above ground. Keep the ladders inside the settlement. Use **R** or **Flip** to reverse them.

Select one of your finished plain stone sections and choose **Gate** or **Tower**. Alternatively, place the Defence plan directly over the wall. A tower needs a clear **3.9 m** depth. Extending an open end adds one new section to the order for 25 more stone.

| Structure | First era | Stone | Base HP | Solo time |
| --- | --- | ---: | ---: | ---: |
| Stone wall, per section | I | 25 | 3,000 | 4 s |
| Gate fitted to a wall | I | 50 | 4,000 | 8 s |
| Wall tower fitted to a wall | II | 250 | 3,000 | 25 s |

A refit keeps the existing wall in service, along with its guards, weapon and remaining health percentage. Cancelling returns 75% of each paid upgrade resource, rounded down, and leaves the original wall standing.

**Automatic** raises the gate for friendly traffic. **Hold open** keeps it raised for allies. Wait for the passage to clear before choosing **Lock**. Enemy troops must break through or find another route.

### Defend from above

![Tower ramparts with the standard mounted at the right edge](tower-ramparts.jpg)

- Select archers and right-click or tap the wall. They climb the ladder and can move across connected walks. **Recall** sends them down. Each section holds three troops. A round bastion holds six.
- Once on the walk, posted shooters gain **3 m** of base range. Stone cover cuts ordinary ranged damage by **25%** and siege damage by **50%**. Timber cuts ordinary ranged damage by **15%**.
- A completed stone section stops ordinary arrows and resists ignition. Siege engines can breach it. Melee troops can chip away at the masonry at one-quarter damage, so a force without siege engines can still break through.
- A wall tower’s rooftop springald fires automatically every **3.9 s** at up to **16 m**. It deals **60** base damage, plus **50** against ships. The flag flies to the right when viewed from the ladder.
- Build a **Siege Workshop** and open **Ramparts** with **Shift + C** to fit a ballista, mangonel or hot oil. The installed weapon takes the springald’s place. Removing it restores the springald.

### Independent cities

New independent cities start with **12 wall archers**, up from four. Their fortified sections have **double health**, including paid replacements. For example, a standard 3,000 HP stone wall has 6,000 HP in an independent city. This bonus belongs to independent cities. Player towns and separate independent castles keep their own defences. Loading an older battle preserves existing losses and damage.

## Balance references

The requested [stone wall](https://ageofempires.fandom.com/wiki/Stone_Wall_(Age_of_Empires_IV)), [gate](https://ageofempires.fandom.com/wiki/Stone_Wall_Gate) and [tower](https://ageofempires.fandom.com/wiki/Stone_Wall_Tower) pages returned HTTP 402 during development. The numerical comparison used the [AoE4 World building data](https://data.aoe4world.com/buildings/all.json).

Empire Skirmish uses its own era progression, distances and construction pace. Base build times multiply the reference durations of 16, 30 and 90 seconds by 0.28 and round to whole seconds. Crew and nation bonuses then affect work speed. The 3 m range bonus, 16 m springald reach, 4,000 HP gate and reduced melee damage suit this map and its combat rules.
