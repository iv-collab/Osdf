# Empire Skirmish

**Shield Wall · 2.10.0** is an offline real-time strategy game. This repository includes the playable browser source, the landscape material maps, the in-game film and the optional Windows and Android hosts.

## Download and play

Get the ready-to-play files from [the latest release](https://github.com/iv-collab/Osdf/releases/latest). Choose Browser for a single offline HTML game, Windows for the WebView2 desktop version or Android for the signed APK. The complete package includes all three editions and the source. Extract ZIP files before playing.

For maximum visual detail on a capable computer, choose **Settings → Rendering → 4K · Ray shadows** before the match. The high-resolution materials and in-game film are included in every edition. If performance drops, choose **High detail** or **Automatic**.

![Castle town with the full battle panel](docs/battle.jpg)

[Field controls](docs/field-guide.txt) · [Villagers](docs/people.jpg) · [Group orders](docs/orders.jpg) · [Era progression](docs/progression.jpg) · [Volcanoes](docs/volcano.jpg)

## Shield Wall 2.10.0

Select troops, then open **Shield Wall** on the Short or Full navigation bar. On a narrow phone the button reads **Shields**. On a keyboard, **F** selects field troops and **Shift + Z** opens the [formation panel](docs/shield-wall.jpg).

| Formation | Shields on foot | Protected directions | Protection | Damage |
| --- | ---: | --- | ---: | ---: |
| Line | 2+ | Front | +20–30% | +5–8% |
| Canopy | 6+ | Front and overhead | +35–45% | +9–11% |
| Testudo | 12+ | Front, overhead and both flanks | +50–60% | +12–15% |

Choose **Auto** for the highest available tier. Pick a facing and a shield design, then choose **Form here** or **Place on map**. The gold arrow points forward. The dashed red line marks the open rear, where normal defence applies. Individual shield count, weapon mix and heavy shields determine the bonuses. Foot soldiers in supporting ranks share them once in position. Losses can weaken or break the wall.

[Legion](docs/wall-legion.jpg) · [Round](docs/wall-round.jpg) · [Kite](docs/wall-kite.jpg)

### Field bags

Open **Bag** and choose an item. **[Transfer or swap](docs/transfer.jpg)** lists active friendly carriers with selected units first. Give an item or [trade one for another](docs/swap.jpg) even when both bags are full. **Drop** leaves a [satchel](docs/satchels.jpg) on the ground. Select it and choose **Pick up**, or send a group to loot the area. An Immortal Stone protects only its current carrier.

### Background music

Use **Pause → Choose MP3** or **Settings → Choose MP3**. On desktop you can also drop the file onto the game. Choose the volume, toggle looping, pause playback or reset to the original score. Imported tracks stay on the device when local storage is available and are separate from save files.

## Legends 2.9.0

- **[Army orders](docs/army.jpg)** let you select the entire army with Ctrl + A, including wall defenders. Use [Upgrade skills → Train all](docs/training.jpg) to teach one rank to each eligible soldier. Auto-fit all equips gear from each unit’s own bag. Auto on loot keeps checking as they collect equipment.
- **[Obsidian armour](docs/obsidian.jpg)** gives your ruler a black crest, lion clasps and a laurel shield. In [Ruler & arms](docs/royal-style.jpg), choose Obsidian, Crown or Random. The choice stays with the ruler on reload and leaves combat stats unchanged.
- **[Immortal Stones](docs/Rimeward.jpg)** keep a soldier alive beyond two eras. Carry one in the unit’s bag. Activate Bloodfire for 35% more damage, Rimeward for 35% less damage taken, or Roseheart to heal 35% of maximum health. The first two effects last 12 seconds. All three share a 60-second cooldown.
- **[Bag → Trade → Supplies](docs/bag.jpg)** lets you order a stone for 1,000 gold and 1,000 food. The buyer walks to the Exchange before paying. Explore relic sites to find a free stone. Combat and hazards can still kill the bearer.
- **[Kings and queens](docs/king.jpg)** grant 10–30% Glory to damage and protection across the realm. Select your ruler to activate Lion’s Call or Sun Aegis.
- **[Hall of Glory](docs/heroes.jpg)** offers Dorian from Era II for 4,500 gold and two population. His banner protects nearby troops. Dawn Guard heals and strengthens them.
- **Equipment** includes automatic fitting, weight penalties, 65 Exchange offers and five legendary weapons. Their influence grants 10–45% damage or protection within 5 metres.

[Field guide](docs/field-guide.txt) · [Bloodfire](docs/Bloodfire.jpg) · [Roseheart](docs/Roseheart.jpg) · [Dorian](docs/dorian.jpg)

![Rimeward at the Arms Exchange](docs/Rimeward.jpg)

## Build and play

Use Node.js 22 or 24 LTS with npm. From this directory run

```sh
npm ci
npm test
npm run build
```

Open **public/empire.html** in a modern desktop browser. WebGL 2 gives the best visual quality. The game also includes a software renderer. You can move the finished HTML to another device. Its fonts, film, images, textures, scripts and styles travel with it.

The first install downloads the exact npm packages in the lockfile. Subsequent builds work offline with those packages installed. Keep the generated HTML outside Git. For a web release, upload the built file separately or serve it over HTTP. Each individual source file fits within GitHub’s standard file size limit.

## Viking tribes and volcanoes

Choose up to four Viking tribes for a new skirmish. Each tribe sends
a separate winter raid. The first raid starts after three seasons and
the others follow at 25-second intervals. Open Vikings under More or
press Shift + J, then select a tribe. Find camp locates its longhouse.
Destroy that longhouse to stop that tribe's raids. Free Build stays
peaceful even when your saved settings include Viking tribes.

You can also choose up to four volcanoes. Selecting a volcano on a small
map expands the map to 3x. Choosing a smaller map turns volcanoes off.
Tap the volcano clock or press Shift + V repeatedly to visit each crater.
Lava burns everything within 30 metres for 18 seconds every two game
years. Move troops outside the rings when the warning appears.

## People and group orders

Open People to inspect your villagers. You can also use Shift + T on
a keyboard or choose People under More on a phone.

In Appearance, select a villager and rotate the model. Choose Face to
zoom in or use the motion list to preview a task. Adjust the build,
height, clothing, colours, hair or facial details. Save the match to
keep your changes.

Upgrades lists eight village trades. Their three ranks unlock in Eras
I, II and IV. Each purchase improves all eligible villagers, including
future recruits. In Full navigation, select the era numeral to compare
monuments and bonuses. Battle statistics opens the field report.

After a victory, choose End Mission to return to the menu, Play again
to start over or Endless Mode to keep your army and continue on the
same map. Your realm can still fall in Endless Mode.

Select a group by dragging a box around your units. On a touch screen,
tap the dashed square before dragging. Press G to select workers or F
to select field troops. Open Orders or press Shift + X. Choose Select
entire army or press Ctrl + A to include wall defenders. On a phone,
you can also use More → Entire army. Picking defenders
leaves them at their posts until you issue a movement order.

In Upgrade skills, choose a skill and press Train all. Each eligible
unit spends one point for one rank. To unlock Fury on fresh recruits,
train Keen Edge first. Press F6 to activate the group's assigned skills.
Auto-fit all checks each unit’s own bag. Turn on Auto on loot to repeat
the check on pickups, purchases and level-ups.

Choose Attack and point at a target. To recover equipment after a
battle, choose Loot area and point at the ground near the fallen soldiers.
The group searches a 16 m radius. Hold ground keeps the group in place
while it fights. Treat sends medics to wounded members of your selection.
Assist sends builders and workers to a construction site, a damaged
building or a fire. Gather sends them to a resource, fish or livestock.
Each command shows how many of your units can carry it out. Open the
Attack guide in Orders to compare reach, armour and counter bonuses.

## Exploring relic sites

Open Relics on the map, tap More > Relics or press Shift + R. Open
the book on the site panel to inspect all nine illustrated entries.
Choose a hero, soldier or worker and use Send unit to visit a site.
Keep them within 5 metres for 120 to 180 game seconds. Leaving the area
resets their progress. Pausing the battle also pauses the countdown.

Each site has one treasure for your side. Check your shared vault or
the unit’s bag. Each unit can activate that site once. Fire, frost or
poison may help or harm the visitor for another 120 to 180 game seconds.
Saving the battle preserves the timers.

## Visiting the Arms Exchange

Select a worker, soldier or hero and use Shop or press F7. A new match starts with an Arms Exchange. In an older save, build one from the Military list. Check the visiting unit’s level and price, then buy or sell gear. Choose Craft to modify a piece you own. Open Bag to equip items.

## Source guide

- `main.js` starts the game. `world.js`, `data.json`, `sim.js` and `battle.js` define the world, rules, simulation and battle controls.
- `treasure.js` defines personal equipment, dropped items and the vault. `worn.js` attaches equipment to the rigs. `talents.js` holds the skill rules. `group-training.js` applies training and equipment orders to the selection.
- `smith.js` handles equipment trading and crafting. `exchange.js` and `relic-view.js` show the shop and animated items. `elements.js` describes elemental combat effects.
- `relic-plates.js` imports the PNG artwork from `plates/`. The standalone build embeds these images for offline play.
- `vikings.js` schedules the raids and places the camps. `raven.js` shows the tribe reports. `caldera.js` controls eruptions.
- `trades.js` defines the village upgrades. `full-panel.js` shows era requirements and battle statistics.
- `people.js` controls the roster. `folk-body.js`, `folk-head.js` and `folk-motion.js` build and animate villagers.
- `squad-panel.js` displays the orders for the current selection. `squad-orders.js` coordinates healing, looting and other assignments.
- `shield-kit.js` reads each loadout. `shield-wall.js` manages movement, formations and coverage. `shield-panel.js`, `shield-ground.js` and `shield-rig.js` draw the panel, ground markers and shield poses.
- `treasure.js` manages transfers, swaps and drops. `drop-bag.js` and `dropFx.js` show the satchels and their contents on the map.
- `view.js` and `fallback.js` provide the hardware and software renderers. Character and building models are constructed in code.
- `shell.html`, `build.cjs` and `scans.cjs` make the standalone page. The build reads the CSS files in order, bundles the game and embeds game art and media. The stills modules contain pre-rendered artwork.
- `chronicle.mp4` contains gameplay footage. Select a local MP3 in the game or place an optional `theme.mp3` in the project root before building to embed a soundtrack. Only distribute audio you have permission to share.
- `refs.json` contains the in-game reading list. The build does not fetch these sites.

## Optional native builds

Both hosts load **public/empire.html**. Run the browser build first and repeat it after editing the game.

### Windows x64

Install a current .NET SDK on Windows, the .NET Framework 4.7.2 targeting pack and the Microsoft Edge WebView2 Runtime. From the repository root run

```powershell
dotnet build windows/Empire.csproj -c Release
```

The project restores the Microsoft.Web.WebView2 package from NuGet. Keep the executable, configuration file, WebView2 dependencies, Data folder and Notices folder together under `windows/bin/Release/net472/`. The end user needs the WebView2 Runtime and .NET Framework 4.7.2 or newer.

### Android

Use Linux with Bash, zip, JDK 17 or 21, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK root and put the JDK on PATH. Run

```sh
bash android/build.sh
```

This produces **android/build/empire-unsigned.apk** for Android 12 and newer. Sign a copy with your own Android signing identity before installation. Android requires the same signer to update an existing installation. Keep your private key outside this repository. See the [Android signing guide](https://developer.android.com/studio/publish/app-signing).

## Licences and attribution

This source package grants no blanket licence to redistribute the game or its artwork. The project owner can choose a licence separately. The following components have their own terms.

| Component | Terms | Included notice |
| --- | --- | --- |
| Three.js | MIT | [Three.js](notices/three.txt) |
| esbuild | MIT | [esbuild](notices/esbuild.txt) |
| Alegreya Sans | SIL Open Font License 1.1 | [Alegreya Sans](notices/alegreya-sans.txt) |
| Cinzel | SIL Open Font License 1.1 | [Cinzel](notices/cinzel.txt) |
| Poly Haven material scans | [CC0 1.0](https://polyhaven.com/license) | [Texture artists and source pages](hdtextures/credits.txt) |

The generated HTML includes its font and renderer notices and texture credits. The optional Windows build restores Microsoft’s WebView2 SDK under its own licence and copies the package’s licence and notice files to the build output.
