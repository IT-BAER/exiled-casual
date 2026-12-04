# Changelog

All notable changes to this project are recorded here, in the shape
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) gives it, with versions
following [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The last five released sections are also what the main menu's Patch Notes
window shows. They are not copied by hand: `node tools/changelog_to_news.mjs` reads this file and
writes `apps/web/src/news.generated.ts`, and a test fails if the two disagree.

## [Unreleased]

## [0.8.2] - 2026-12-04

### Changed

- A map boss dies with a death sound of its own, and finishing a map plays a
  chime.

### Fixed

- On a first visit, the loading screen's longest pauses are shorter.

## [0.8.1] - 2026-12-03

### Changed

- The hideout's shop tables run down the room, with Maren and Varkis behind
  them facing you, and Varkis no longer stands under the mana orb. The map on
  Maren's Atlas table is sharper.
- Maren and Varkis turn their heads to you only while you stand at their table
  or have their window open.
- Maren's hair is a natural ginger instead of dark auburn.
- Every loot label on the ground is about as large as a Waystone's. The tier
  still shows in its colour and frame.
- After you press Activate, the first-map step says Enter a portal and the Map
  Device stops beckoning.
- The hideout loading screen is repainted in the style of the other loading
  screens. The loading frame is blackened iron that shows all four corners on
  any screen shape.
- The character select screen lights your character with the hall's fire
  instead of a grey wash.

### Fixed

- Movement, skill and hotkeys work with a non-Latin keyboard layout (Russian,
  Greek and others) active: a letter key acts as the key it sits on, instead of
  the game ignoring the keyboard until the layout is switched to English.
- On an AZERTY keyboard the number row drinks flasks without Shift, instead of
  typing "&" and "é" that no bind matched. A key you bound before this update,
  on AZERTY or a non-Latin layout, keeps its action.
- A keeper you moved in Edit Hideout goes back behind his table if this update
  put the table where you had left him.
- On a first visit, the loading screen no longer freezes for several seconds
  at a time while the game prepares its graphics.
- G picks up the nearest item that fits in your bag, so a full bag no longer
  refuses a stackable scroll that lies next to a bigger item.
- The death recap lists each source's damage per element, so it agrees with
  the tip.
- Frozen, shocked and electrocuted monsters show their status icon instead of
  a missing image.
- Loot beams lose their black dotted outline.
- On the coast, ledge and dune stones stay off the sand you walk on, so you no
  longer stand half inside a rock.
- You can no longer stand inside the corner of a hideout table.
- Mouse or WASD movement chosen in Options from the main menu applies to the
  selected character, instead of only showing its key map.
- Menu backdrops, the Atlas and the loading screens are no longer stretched and
  blurred on 1440p screens.

## [0.8.0] - 2026-11-16

### Fixed

- Maren's gown and the Emberbound robe no longer show a boot through the back
  of the skirt while walking.

## [0.7.9] - 2026-11-13

### Changed

- Tier 13, 14 and 15 maps are harder than tier 12: their monsters hit about
  1.2, 1.4 and 1.6 times as hard as a tier 12 monster, where before all three hit
  about as hard as tier 12. Tier 12 and below are unchanged.
- Maren has a new look: her own face, regrown hair, a dark gown with lace and
  knee boots. She stands with her hands folded at the waist and turns her head
  to watch you.
- The Emberbound holds her own on tier 13-15 bosses: Mantle of Embers also makes
  you take 20% less damage from every hit, and Kindling Hex makes cursed enemies
  take 60% more fire damage (75% from gem level 10) instead of 25% (35%).
- Varkis and Maren stand square behind the middle of their tables, facing you.
- The Atlas is a torn, stained parchment sheet lying on crimson velvet, with the
  world printed on it, instead of a painting that stops at a hard edge.
- The wares and candles on Varkis's and Maren's tables glow softly, instead of
  shining like fresh loot on the ground.
- The equipment panel uses Path of Exile 2's layout: the amulet sits beside the
  top of the body armour, a ring on each side one row lower, and gloves and boots
  below the rings. The life and mana flasks stand beside the gloves and boots.

### Fixed

- After an update, Maren could appear bald and half dressed until a second
  reload: the game now asks for each changed model under a new address, so no
  cached copy of the old one can answer.
- The Edit Hideout banner's Reset and Done buttons fit their labels and carry
  icons, instead of floating in an empty band.

## [0.7.8] - 2026-11-08

### Fixed

- Maren's hair no longer dips into her head at the temples.

## [0.7.7] - 2026-11-08

### Fixed

- Maren's skirt no longer shows light patches where it parts as she turns, and
  her slippers are dark under the hem.

## [0.7.6] - 2026-11-08

### Added

- Edit Hideout: the small arrow above the right end of the experience bar
  opens it. Click any piece to pick it up, the mouse wheel turns it, a click
  puts it down, right click or Escape puts it back. Furniture, the stash, the
  map device, Varkis and Maren all move, and your arrangement is saved.
- Varkis now sells from behind a counter laid out with his wares, and Maren
  keeps a big table with your own Atlas on it in relief: every place, every
  route, and a lit pin for each place you have cleared.
- Options > UI has a cursor size setting, Small to Huge, for both cursors.

### Changed

- The hideout is cosier and laid out by hand: rugs, a bookshelf, stock behind
  the stall and a fire corner, nothing standing in a straight line, and every
  path to the device, the stash and both traders still open.
- Maren wears long red hair and a dark velvet gown.
- The cursor leans slightly while a mouse button is held, and the plain arrow
  is a little dimmer and turned like PoE's.

## [0.7.5] - 2026-11-07

### Added

- Drag the Atlas while the map device is open, so places hidden under the
  inventory can be reached.
- Options > UI has a cursor picker with a picture of each cursor: the plain
  arrow or the gilt blade.

### Changed

- The default cursor is a plain steel arrow.
- Your character's voice sits under the fight and sounds like the place you
  stand in.
- Maren talks to herself only while you stand idle in the hideout, every three
  to five minutes.
- The desert wind is much quieter.
- The dodge roll and the Vaulting Shot backflip play slower. Movement is
  unchanged.

### Fixed

- No more hits while a map is still loading: nothing spawns close to the
  entrance, and the game waits behind the loading screen.
- The tracker under NEXT MAP no longer shows an Install button.
- The old hurt grunt no longer plays over your character's voice.
- Monsters no longer get stuck in narrow gaps, standing still while they
  chase you.

## [0.7.4] - 2026-11-07

### Added

- The main menu shows the newest devlog screenshots beside the buttons, one
  large and two small. Click one to see it full size.
- A Patch Notes window on the main menu lists the last five releases in short.
- Maren the cartographer talks: she greets you when you walk up, and says a
  line when her table of Waystones opens and when it closes. Now and then she
  says something to nobody in particular.
- Your character talks: a grunt when a hit lands hard and a cry when one
  nearly kills you, and a line when your life runs low, on a kill streak, when
  a boss wakes and when it falls, on a rare drop, a level up, your death and
  each new map.

### Changed

- Maren stands further out from the middle of the hideout.

### Fixed

- Stepping through a portal no longer flashes every spell effect over the
  hideout for a moment before the loading screen appears.

## [0.7.3] - 2026-11-07

### Added

- Hard rares: a rare monster with a second modifier (Hulking, Relentless or
  Savage) that always drops a rare item. The first rare of every map you clear
  for the first time is one, and after that about one map in three has one.
  They glow hotter, and the target frame says "Drops a Rare Item".
- After you kill a map's boss, the objective names the place its Waystone
  opens. Back in the hideout it names your next map and tier, and the Map
  Device glows until you open it.

### Fixed

- The game no longer crashes when the browser translates the page. Translation
  is now off inside the game view, so the interface stays in English there.
- Seating a Waystone in the Map Device could crash Safari with page
  translation on.
- A dark band showed past the sleeve on the upper arm of every chest piece.

## [0.7.2] - 2026-11-06

### Added

- Quivers for the Stalker's off hand: the Stalker Quiver (Fire Damage to
  Attacks) and, from level 16, the Stalker Barbed Quiver (increased Critical
  Strike Chance). A bow allows only a quiver beside it, a quiver is worn on the
  back, and without a bow it is disabled and gives nothing, as in PoE1.

### Changed

- Thornward is now a quiver instead of a buckler, so the Stalker can wear it
  with his bow. Its mods are unchanged. A Thornward you already own becomes a
  quiver when the character loads, and moves to the stash if the backpack has
  no room for the taller piece.
- Every unique now carries one mod that no rare item can roll. The uniques that
  changed for it are listed below.
- Ashmaw gives +1 to Level of all Fire Spell Skills instead of maximum Mana.
  The skill tooltip shows the raised level, for example "Level 8 (+1)", and a
  gem at level 20 casts as level 21.
- Emberchoir recovers 3% of maximum Mana on each kill instead of giving
  maximum Life.
- Cinderveil makes you unaffected by burning ground instead of giving Armour:
  a boss's burning ground no longer sets you on fire.
- Oathbreaker has Culling Strike instead of Strength: a hit that leaves an
  enemy at or under 10% of its Life kills it, bosses included.
- Gravewall gives +3% to maximum Lightning Resistance instead of maximum Life.
  The character sheet and the death screen read lightning resistance against
  the raised cap.
- Anvilheart takes 10% less Physical Damage from Hits instead of giving Chaos
  Resistance. It applies after armour; bleeding is not a hit and is not
  reduced.
- Quietus's arrows pierce an additional enemy instead of adding Cold Damage.
- Thornward chills a monster that hits you for 1 second instead of giving Cold
  Resistance.
- Mossback gives 10% increased Movement Speed instead of Chaos Resistance.
- An unidentified item can no longer be equipped, as in PoE: identify it first.
  A piece you already wear unidentified stays on and loads identified.
- Cinder Ground and Captive Sun land at most 16 units away, like Skyfire,
  instead of anywhere the cursor points.
- Monsters hit harder from map tier 3 up, and bosses have more life from tier 4
  up. Tiers 1 and 2 are unchanged. A tier 10 monster now hits about three
  times as hard as before, and a tier 10 boss has about twice its old life, so
  defences and flasks matter in the later maps.
- A newly unlocked skill now takes middle or right click when the five numbered
  sockets are full. When no socket is free at all, the game says so and marks
  the skill bar until you pick a socket for it. A character that already holds
  skills without a socket gets them placed on empty mouse sockets once, the
  next time it is loaded.
- Split Arrow costs 14 mana instead of 20, so the Stalker no longer drinks its
  mana flask dry in the first maps.
- Skyfall Volley drops fourteen arrows from gem level 5 and sixteen from gem
  level 15 (was sixteen and twenty). It is still the Stalker's best pack skill.
- Faultline's second aftershock at gem level 15 now hits for 15% of the first.
  It still erupts and stuns, but the gem no longer more than doubles its damage
  in its last six levels.
- Ember Bolt crits on 10% and Ember Spark on 8% before gear (were 7% and 5%),
  so critical strike chance on Emberbound gear and passives pays off.
- Kindling Hex winds up as fast as Ember Bolt (0.3 seconds, was 0.5), so
  cursing a pack no longer costs more time than it saves.
- Strike's gem level 15 widens its swing to 240 degrees instead of a full
  circle. The free attack no longer replaces Ground Slam.
- Cast speed now also shortens how often a spell repeats, not only its
  wind-up. The skill tooltip shows the shorter cooldown and the higher damage
  per second.
- Fire and cold on a wand or focus now count as a share of the spell's own
  hit, the way they already did on an attack weapon: each point adds up to an
  eighth of the hit, so the bonus grows with the gem. A good wand drop now
  matters as much to the Emberbound as a good weapon does to the other two
  classes.

### Fixed

- The legs no longer stumble for a moment when a spell or a shot ends while
  you run. Only the arms ease back from the attack.
- Sniper's Mark no longer swings the bow up at the sky after the shot.
- Hit flashes, melee sparks, instant skill areas and the Ground Slam crack no
  longer go missing when the game hitches for a frame.
- Stacked fire glows orange to white instead of lemon yellow.
- Lightning Arrow cast right after Sniper's Mark draws and looses the bow
  instead of holding it still.
- Herald of Ash's wind-up draws glowing embers in with the ash, so it shows on
  dark floors.
- Ember Spark's bolt and impact are a little larger and easier to follow.
- Infernal Cry and Determination no longer hide the character's body, and
  Haste gathers wind before the buff starts.
- Mother Vhal's tendrils no longer tear while she walks, the Cinder Warden's
  shield no longer shreds, and the Grubling's inner arm no longer shows a grey
  plate.
- The Stalker's hood lies smooth over the upper back, so a quiver sits closer
  to the back instead of resting on the hood's folds.

## [0.7.1] - 2026-11-04

### Fixed

- Entering a map can no longer leave you stuck on the loading screen. If the
  world takes too long to report itself ready, the screen comes down anyway
  after about 20 seconds.
- Your characters no longer go missing from character select when the browser
  is slow to read your save. The game tries again, and if it still cannot
  read it, it says so and asks you to reload instead of showing an empty list.

## [0.7.0] - 2026-11-04

### Added

- Six new skills for every class, each with its own animation, effect, sound
  and icon. Every class skill now carries a name of its own.
- Ailments show on the monster itself. Cold hits build up frost until the
  monster freezes solid for 4 seconds, and a frozen monster killed shatters
  into ice. Lightning can shock, so the monster takes more damage for a while.
  Burning, poison and bleeding each have their own look on the body.
- Arcing Arrow electrocutes: its lightning builds a charge on what it strikes,
  down the whole chain, and a full charge holds the monster in place for
  3 seconds inside a crackling shell of arcs. Bosses are immune.
- Maren the cartographer now stands beside the Map Device. She sells waystones
  from a table that changes every ten minutes and whenever you level up, at a
  high price, and buys waystones from you.
- The hideout feels lived-in: candles on the table, a full bookshelf, grain
  sacks by the stores and a cauldron by the fire.
- A running buff or aura lights its skill slot with a slow lap of light round
  the frame. Buffs have tooltips, and the mana globe's tooltip names the share
  your auras reserve, which the globe draws as grey liquid.

### Changed

- The first load into the hideout is about a third faster (13.7 instead of
  21 seconds on the test machine), and the props and animation downloads are
  smaller.
- No skill stutters on its first cast any more: everything a fight can show is
  prepared behind the loading screen.
- Older skills were rebalanced against the new ones. Earthquake now slams the
  floor, and Sunder and its aftershock land ahead of you.
- Buff casts are shorter, and an aura now switches off with a falling gust of
  wind. No sound ends abruptly any more: every one fades out.
- Skills that use the whole body leave the legs to walking while you move.

### Fixed

- Switching an aura off starts its cooldown again.
- Ground Slam's crack no longer flares white.
- A waystone bought from Maren in the very moment her table changes is no
  longer swapped for a different stone at a different price.

## [0.6.0] - 2026-10-31

### Added

- Orbs craft waystones. An Orb of Transmutation makes a normal waystone magic,
  an Orb of Alchemy makes a normal or magic one rare, and an Orb of Elevation
  turns a magic waystone rare with all its modifiers rolled anew. A waystone
  with modifiers pays a second waystone one tier higher when you clear its
  map, so you choose when to climb the Atlas instead of waiting for a lucky
  drop.
- Every map boss has new attacks and a third phase. The Cinder Warden tears a
  line of molten rock toward you and, near death, calls down burning rocks.
  Sirrath raises a ring of fire that spares only those at his feet or beyond
  its edge, and in his last phase fires lances of sunlight at you. Mother Vhal
  keeps calling her brood out of the water once she is hurt, and at the end
  makes the bog erupt where you walk. Ghaltrek charges down a path of bursting
  thorns, and in his last phase thorns burst all around him.
- Heavy boss attacks are easier to read: the boss glows red and coils its
  swing while it winds up, the marking on the ground shows when the hit lands
  as well as where, and every hit lands with its own effect and sound.
- The larger monsters no longer all attack with the same swipe. Each strikes
  in its own way: sword bearers swing their blades through the hit, brutes
  gore, grab or club with their fists, and the big beasts stomp. The heavy
  monsters and the map bosses have a separate slam for their big attacks,
  which lands exactly when the marking on the ground fills, and a charging
  monster runs all the way in and strikes as it arrives.
- The main menu tells you when your device cannot play well: on a touch-only
  phone or tablet that the game needs a keyboard and mouse, and when the
  browser has hardware acceleration turned off. Play stays open either way.
- A new character is shown the way to its first map. Until it enters one, the
  hideout shows the objective "Open the Map Device" under the minimap, the Map
  Device glows and pulses, and the loading screen explains how to start a map.
- The character list names your next goal for the selected character: the
  next map to clear on the Atlas and its tier, or the next level once it is
  close. In Chrome and Edge an Install button beside it adds the game to your
  desktop or home screen.

### Changed

- Every map holds two or three rare monsters instead of one. The first waits
  with the first pack you meet, the others further along the way, so a map
  offers its first rare fight in the opening minute and not beside the boss.
- The rare monsters of one map no longer all share one element. Each rolls
  its own, so one map can ask for more than one resistance.
- The Ironsworn's Strike hits harder (16 instead of 10), so the free swing
  still finishes a long fight against a rare when his mana runs dry.
- Your first run of The Wrackline brings no Rotting Behemoth, the heavy the
  strand borrows from the swamp, and its rare monsters hit softer than
  elsewhere. Both return from the second run on.
- The death screen ends with the one thing to do next: resurrect at the
  checkpoint while the map has a portal to spare, or in the hideout, where the
  Map Device opens the map again.
- The monsters a boss calls into the fight, such as Mother Vhal's brood, are
  as strong as the rest of the map's monsters: they grow with the map's tier
  and its waystone instead of keeping their base life and damage.

### Changed

- The game loads faster. It starts downloading while you pick or create your
  character, so on a slower connection the wait after pressing Play is about
  a fifth shorter, and the line along the foot of the loading screen now fills
  as the game really gets ready.
- The game reports a few more anonymous counts, so we can see where new
  players get stuck: whether the map device was used, rare monsters and
  bosses met, caches opened, how you came back after dying, why a name was
  refused (never the name itself), and how long each step of loading took.
  The privacy page lists them all. Do Not Track and Global Privacy Control
  still turn every report off.

### Fixed

- An orb that cannot change a waystone no longer plays the craft sound as if
  it had worked.
- On smaller screens the Atlas panel for a map no longer covers the backpack,
  so a waystone in its first column can be dragged again, and the panel moves
  aside so the open inventory no longer hides its socket and Activate button.
- The inventory's tabs no longer draw a line under the tab you switch to.
- The Bog Drowned no longer stretches a sheet of skin from its fist down to
  its knee when it strikes.
- The Cinder Warden, the Drowned Grubling and the Hoarfrost Spitter no longer
  stretch sheets of skin from their arms to their legs and flanks when they
  walk or strike.
- A map boss now swings when it attacks; it used to hit without moving.
- The creatures a map boss calls up now get the Waystone's monster resistance
  modifiers, like every other monster there.
- The red markings that warn of a hit now stay red on bright floors. On desert
  and beach sand they used to fade to a pale pink that was easy to miss; on
  dark floors they darken the ground instead of washing it red.
- Mother Vhal's slam now throws mud and bog water out around it, where only a
  thin ring showed before, and her Bog Geyser shoots up as a jet of water that
  sprays back down instead of a cloud of dark smoke.
- Spitters that circle you between shots or back away from you now step
  sideways or backwards on their legs, instead of walking forward while they
  slide.
- A character name can use the letters of any language, such as José, Jürgen
  or 李小龍. Only English letters were accepted before, so Create stayed
  greyed out for everyone else.

## [0.5.1] - 2026-10-28

### Added

- The inventory has a Cosmetics page, laid out like PoE1's: a slot for every
  piece of gear, flask skins, a pet and effects. The Celestial Cat goes into
  the Pet slot with a click and comes out with another; the Options switch is
  gone.

### Changed

- A brute's charge shows the path it will run on the floor, from the brute to
  where it lands, instead of a disc at the landing point.
- Ground Slam drives the hammer head into the floor, not just the fist.
- The Wrack Drowned is rebuilt: no glow, an anchor that reads as an anchor,
  and arms that swing free of its body.

### Fixed

- Many sounds at once no longer stack into one loud blast.
- Your shadow shows your arms again, and a shield in your hand no longer
  throws a huge shadow across the room.

## [0.5.0] - 2026-10-26

### Added

- A Celestial Cat companion floats beside you: a black cat with a starry coat
  and cyan crescent eyes that hovers at your side, gallops through the air
  when you run, swims and chases its tail when you stand still, and drops in
  somersaulting when you arrive. Turn it off under Options.
- Ground Slam breaks the floor: rock chunks and dirt fly along the blow and a
  jagged crack stays behind, fading over time.
- Ember Bolt flies as one comet with a white-hot head and a burning tail, and
  Blink smears a violet comet from where you left to where you arrived.
- Loot labels use the NeverSink semi-strict filter's styles: currency by its
  tier, waystones by map tier, and so on.
- The Strand has its own loading screen.

### Changed

- Energy shield is a ring of crystal segments over the life globe, filling and
  draining smoothly, like PoE2's.
- The tower shield is braced low at your flank while you run and attack,
  instead of swinging around with your arm.
- Casting turns the wand onto the target from the shoulder instead of
  stretching the arm wide.
- Tier 1 maps are area level 2, so the first map no longer starts at level 8.
- A hovered loot label rises over the labels that overlap it.
- Walking to a monster, label, portal or the map device routes around
  obstacles.
- Brazier flames sit inside their bowls and are fuller at the bottom.

### Fixed

- Items dropped on the hideout floor stay there across map trips and reloads.
- An orb or Scroll of Wisdom works on a worn piece without taking it off.
- Swapping or taking off gear with a full backpack says Inventory Full instead
  of snapping back silently.
- A stash piece dropped on a paper-doll slot is worn, and the old piece goes
  to the stash.
- A boss killed during its wind-up no longer lands the slam.
- The Ironsworn Tower Shield has its 18 base Armour.
- Rare item names no longer borrow words from base names.
- The Emberbound robe and the Stalker coat no longer show the leg through the
  skirt's slit.
- Cinder Ground no longer draws a black outline.

## [0.4.7] - 2026-10-23

### Added

- The Swamp's fen pools are water you wade through instead of a wall at their
  edge: the minimap shows them as water, and every step stirs rings in them.
- Monsters that have not noticed you yet stroll a few steps around where they
  stand, pausing between, instead of waiting frozen until you pull them.
- "Choose your controls" shows a mouse with its buttons lit and your movement
  keys as keycaps, instead of paragraphs explaining them.
- The skill bar's mouse slots show a small mouse with their own button lit,
  where a bare "L" and "R" looked like keys.

### Changed

- Fen pools are still water with a muddy bank, and you can see the floor
  through them, clearest at the edge.
- Brazier flames are fuller at the bottom and narrow only toward the tip.

### Fixed

- A reward chest no longer stands inside a fen pool.
- The Swamp's floor no longer paints puddles of its own beside the fen pools.

## [0.4.6] - 2026-10-23

### Added

- Wading through the Strand's shallows stirs the sea: waves ring out from every
  step, foam trails behind the legs, and each footfall throws a splash.
- Ground Slam winds up and drives its fist into the floor as the shockwave
  lands, and Heavy Strike and Ground Slam each have their own animation.
- The braziers on the main menu burn the same flame as the braziers in the game.

### Changed

- The Emberbound is a woman, as her class card always showed: she has her own
  body, and every piece of armour is fitted to it.
- Brazier flames burn in visible licks across the coals, with embers rising
  through them.

### Fixed

- Chest armour no longer leaves small loose shards floating beside the arms.
- The surf line no longer shows a straight seam where two stretches of shore
  meet.
- The Strand's rocks look like wet stone at the waterline instead of wet sand.

## [0.4.5] - 2026-10-22

### Fixed

- The character on the select screen is lit from the front by a warm light
  and no longer looks grey and washed out.

## [0.4.4] - 2026-10-22

### Added

- Water is a shader with swash, foam, depth colour, caustics and sky sheen.
- One amulet and one ring per class family, so the jewellery slots can be
  filled.
- Attacks use the main-hand weapon's own damage, speed and crit, and a wand or
  focus adds its fire and cold to spells.
- Loot beams have a hot core in their rarity's colour, and a rare or unique
  drop lights the floor around it.
- Hovering a portal, stash, map device or vendor shows its name over it, as in
  PoE.
- Refund All asks before it clears the passive tree.
- A weapon value that its own mods changed is drawn in the affix blue.
- Brazier flames burn like real fire, with depth, rising from the coals.
- The hideout floor fades to black past the walkable edge.

### Changed

- Uniques drop about eight times as often, roughly one every 35 maps.
- A new character starts with 160 gold, two magic items and two scrolls.
- A volley such as Split Arrow hits each target with one arrow only, as in
  PoE.
- Swarm monsters no longer poison or bleed, and poison lasts 2 s and bleeding
  5 s, as in PoE2.
- Gear above your level cannot be equipped, and its tooltip shows the level in
  red.
- Each new character gets its own Atlas, starting Waystones and vendor stock.
- Slam circles have a thin glowing rim instead of a dark outline.
- The rare monster glow is a deeper gold, so it shows on pale monsters too.

### Fixed

- A save the browser refuses shows on the HUD until a save works, and full
  browser storage no longer leaves a save hanging.
- A character whose save cannot be loaded no longer starts, so an empty world
  cannot overwrite the real one.
- Creating or deleting a character keeps the shared stash and the other
  characters' progress.
- Level, XP, gold, passives, shards and gear are saved as soon as they change.
- The character list shows the level reached, and Export writes the current
  progress.
- Old v2 save files import again, and a save from another version is refused
  instead of half-loaded.
- Corpses no longer fly off or towards the camera.
- Changing area no longer leaves old materials behind, so long sessions stay
  fast.
- The death recap shows how long an ailment ticked, such as Poison 5s.
- A reward that lands while the reward banner is up joins the banner.
- The character sheet scrolls instead of running behind the life globe, keeps
  values on one line, fits the Amulet and Ring labels at 1280x720 and lists
  the fire and cold a wand or focus adds to spells.
- Escape closes the feedback dialog in one press, keys no longer reach the game
  behind it, and a report names the game version.
- The Auto graphics note names the real floor, 45 fps.
- The controls dialog shows your own key bindings.
- Dragging currency onto the same currency stacks it, and a bought scroll joins
  its pile.
- Clicking a portal walks to the portal, not to the floor behind it.
- The area label names the map you are in, and a portal name at the top of the
  view stays on screen.
- Walking away from the hideout furniture can no longer lose the portals.
- Water foam no longer cuts off along a straight line.
- Debug URL switches no longer work in the released game.

## [0.4.3] - 2026-10-20

### Added

- Hovering a monster shows a target frame at the top of the screen and
  outlines the monster in red.
- Every map has a pack of magic monsters, and magic and rare monsters shimmer
  blue and yellow.
- Every currency and waystone says what it does and how to use it.
- Hovering a flask, on the bar or in the inventory, shows its recovery, charge
  cost, current charges and the key that drinks it.

### Changed

- Letting go of Shift after shift-clicking an orb or scroll onto items takes
  it off the cursor, as in PoE.
- Ctrl-click moves an item between backpack and stash, as in PoE. Shift-click
  still works.
- Piercing Shot hits for 36, so it out-damages the Stalker's free attack.
- Vaal Stone cliffs look like grey rock instead of carved masonry.
- Slam warnings and the rings under rare monsters and Cinder Ground are thinner
  and dimmer.

### Fixed

- A Scroll of Wisdom identifies an unidentified unique.
- Waystone tooltips show their name once, plus tier and area level.
- Flask captions in the inventory show your flask keys, 1 and 2.
- The Strand's three monsters have portraits on the death screen, and a death
  by ailment names its element.
- The class screen no longer marks the empty name field as an error, and it
  says that the class decides your skills.
- The third shard pile at the vendor reads Ember Shards.
- The numpad keys no longer spawn monsters and items.

## [0.4.2] - 2026-10-19

### Added

- Hold Ctrl over an item to see what you wear in its slot beside it. Options >
  Keybinds can switch the key to Shift.
- Hold Shift while you click with an orb or scroll on the cursor, and it stays
  there for the next item until the stack runs out.

### Changed

- The dodge roll cooldown is 1 second, down from 1.5.

## [0.4.1] - 2026-10-18

### Fixed

- The death music plays. 0.4.0 announced it but shipped without its tracks, so
  the area music kept playing; now three slow, dark takes fade in when you fall.
- Monster hitboxes match their bodies. Nine species, the Cinder Warden and
  Sirrath most of all, could be hit and could hit you well outside their model.
- Fights no longer stutter when a monster bolt lands on you or many monsters
  stand near the fire bowls.
- A tab left open across an update reloads itself instead of failing to start
  the game.

## [0.4.0] - 2026-10-18

Alpha. A save may not survive an update yet.

### Added

- The Strand has its own monsters. The Brine Scuttler is a hermit crab that
  comes in swarms, the Wrack Drowned a drowned sailor who charges with an anchor
  in his fist, and the Tide Spitter a clam that spits cold from the tide line.
  Only the Rotting Behemoth still washes in from the swamp.
- Vaal Stone, Swamp and Forest maps are dressed: broken columns, a toppled idol,
  urns and ruin walls in the Vaal stone, lobed trees, stumps, mossy logs and
  toadstools in the forest, gnarled dead trees and reeds in the swamp. Swamp
  maps hold standing pools of murky water with duckweed rafts.
- Every class skill looks and sounds like itself. Each melee skill cuts its own
  swing and Ground Slam breaks the floor, the three bow skills loose three
  different arrows on real recorded bow releases, and Ember Bolt sheds flame and
  lands as a fireball.
- Poison and bleeding reach the player too, show on the body and in the debuff
  row, and ignore armour. The Blood Sentinel poisons.
- Drag an item onto the vendor's shelf to sell it. A Buyback page, from Path of
  Exile 2, undoes a sale exactly.
- The Ironsworn Broadsword, a one-handed sword, drops.
- The passive tree has an outer ring of clusters, bridges between the inner
  ones and a keystone at the end of every spoke.
- Dying has its own music, and the area music comes back on revive.
- The game reports how it runs to its own server, without cookies and without
  storing anything on your device, and honours Global Privacy Control and Do
  Not Track. The Privacy page lists exactly what is sent. The main menu can show
  news and maintenance notices from the server.

### Changed

- The monsters of the Vaal Stone, the swamp and the forest, the Cinder Imp, the
  Cinder Warden, Sirrath and Ghaltrek have new, chunkier bodies in the style of
  the desert set.
- Vaal Stone, Swamp and Forest floors mix in a second ground texture in patches,
  wet with standing water in the swamp, and the three are lit brighter.
- The map's edge sinks into black instead of ending on a cut.
- Poison and bleeding hit harder and carry about a fifth of a pack's damage.
- The roll has a 1.5 second cooldown, and the first 80% of it dodges slams too.
- Packs make room for each other and surround the player instead of standing
  in him, and an attacking monster faces you.
- Ambience is quieter and swells, and on the Strand the surf comes from the sea.
- Smoke and impact dust fade out at their edges instead of drawing grey discs.
- Monsters out of view stop animating, and the game downloads about 13 MB less
  art.
- The tower shield's board runs along the forearm.

### Fixed

- Trees no longer stand at the foot of the rock, where they hid the player, and
  forest canopies read as leaves.
- Cliff rock stands where the collision edge is, so maps have no invisible walls.
- A monster no longer freezes in a passage too narrow for it.
- Swamp duckweed no longer draws a staircase along the bank.
- A seated waystone never sticks in the map device.
- A dropped currency stack is picked up whole.
- Name plates stay on their targets below 100% resolution.
- Auto graphics no longer switches presets on 60 Hz vsync jitter.

## [0.3.1] - 2026-10-15

Alpha. A save may not survive an update yet.

### Added

- Space rolls you a short way toward the cursor, or along the held keys in WASD.
  Projectiles and melee swings pass through you early in the roll. It costs
  nothing and can be rebound in Options.
- The desert is dressed with dead trees, ruin walls, ribcages, skulls and pots
  at the foot of the rock, and its rock is warm sandstone.
- A Portal button left of the inventory chest opens the same portal as its key.
- A pickup with no room in the backpack shows an Inventory Full message.
- A ground item's label brightens under the pointer.

### Changed

- Monster packs fight together. One that wakes alerts its neighbours, shooters
  back off and strafe between shots, and brutes charge from a few steps away.
  The Fen Wisp and the Rotting Behemoth's slam hit a little softer to make up
  for it.
- The desert monsters have new bodies. The Sand Skitterer is a scarab, the Dune
  Spitter a sand toad and the Sunbaked Colossus a sandstone golem.
- Rock meets the floor through a soft contact shadow and dust instead of a hard
  line, and cliff feet are rounded curves instead of a staircase.
- Maps have rounder corners and fewer long straight walls. Open desert and
  forest ground has natural edges instead of square mounds.
- Standing still, a sword strike moves the legs with the swing and keeps the
  feet planted.
- The Ironsworn hits less hard: Heavy Strike and Strike lost the bonus that
  made the first maps much faster for him than for the casters.
- The see-through hole behind cliffs is smaller and softer.

### Fixed

- Portal is no longer a skill gem. It never takes a slot on the skill bar.
- The Cinder Warden no longer freezes between pillars on its way home.
- A robe's front panel hangs still while the character breathes.
- A knee no longer whirls around during a strike.
- The Vaal Construct's fist no longer walks with its feet, and the Hoarfrost
  Spitter's antlers are no longer its hands.

## [0.3.0] - 2026-10-11

Alpha. A save may not survive an update yet.

### Added

- Monsters and bosses have real bodies. Thirteen monsters and all four bosses,
  the Cinder Warden, Sirrath, Mother Vhal and Ghaltrek, are full creature meshes
  now instead of stacked shapes, each walking and idling on its own rig, and the
  Fen Wisp floats. The death recap shows the creature that killed you.
- The world has music and sounds like a place. Every area plays its own music,
  picked at random and never the take it played last, and the main menu has its
  own. Sounds come from where they happen and travel the way they would in a
  cave, a swamp or out on the beach, every effect has several takes so nothing
  repeats, items lift and land in their own material, and Varkis speaks.
  Ambience has its own volume slider.
- Maps are different every run. Opening a map rolls a fresh layout every time,
  even from the permanent Waystone, so the same node is never the same walk twice.
- A new character chooses click-to-move or WASD, Path of Exile 2's two control
  schemes, and the keys follow the choice. Options switch it later.
- In click-to-move, clicking a monster out of reach runs to it and swings once
  you get there, the way Path of Exile does it. Shift attacks in place.
- Graphics presets, a medium shadow setting, and Auto, which picks a preset for
  your graphics card and steps down when the game drops under 55 frames a second.
- Shift and right-click on a currency stack spends it on every item in your
  backpack that accepts it, one each, until the stack runs out.
- Energy shield always regenerates 1% of its maximum a second, with the delayed
  recharge on top.

### Changed

- The first maps are kinder. Monsters hit about half as hard, bosses keep their
  own numbers, and every kill heals you 4% of your maximum life.
- A boss stays in its arena. Lead it more than 16 units from where it stood and
  it walks back home, with the life it had left.
- Burning ground catches from its middle outward and burns out from its rim,
  with a glowing edge, instead of popping in and shrinking away.
- Y opens a portal for free in an open map, the way Path of Exile 2 does it.
  Portal Scrolls only come from the vendor, so most characters had none.
- A hit shows: the body flashes, glowing shards fly off the side that was struck,
  a few dark drops fall away from the blow, and the screen shakes by how heavy
  the skill is.
- Desert, forest and swamp cliffs are real rock instead of masonry.
- Panels and dialogs fade in and out, and each menu screen rises out of black.
- Varkis wears the full Ember set instead of the bare body.
- The passive tree pauses the game while it is open.
- Monster health bars are on by default.

### Fixed

- A map can no longer trap you. A chest or a brazier in a narrow doorway could
  close off the room behind it, and a monster could spawn where nothing could
  reach it.
- A held walk or cast no longer keeps going after you let go of the key.
- Melee hits, bolt impacts and arrows land on the body they hit, not on its
  centre or its aura ring.
- First casts and newly spawned monsters no longer stutter: everything compiles
  under the loading screen.
- A waystone dropped onto the map device stays seated.
- Reward chests no longer stand inside cliff rock.
- A brazier keeps its fire light.
- The body holds a cast's direction through the wind-up and no longer leans back
  when you attack while backing away.
- The create screen dresses the class you picked while it was still loading.

## [0.2.0] - 2026-10-02

Alpha. A save may not survive an update yet.

### Added

- Every character has an attack that costs nothing. The Ironsworn swings at what
  is in front of him and catches two of them if they crowd the doorway; the
  Stalker looses an arrow; the Emberbound throws a mote of fire. None of them
  need mana, so running the pool dry no longer leaves you standing there.
- The braziers burn. Every bowl in the hideout and out on the maps now stands a
  real flame in it, built out of geometry rather than painted on a card, with a
  white-hot core, a tongue that tears at the top and sparks that leave it.
- Skills unlock as you level and get stronger on their own kills. Every skill on
  your bar earns a share of the experience a kill pays, hits harder and costs
  more mana as it climbs, and gets a real upgrade at levels 5 and 15: Ember Bolt
  starts piercing, Cinder Ground scorches a wider patch, not just bigger
  numbers. A maxed skill runs a fixed mana pool dry faster than a fresh one, so
  the payoff for levelling one all the way is real but not free. Your free class
  attack levels too, on its own account: it takes nothing from the skills you
  chose, but it does not stay a level-1 stick forever either, and the Ironsworn
  who keeps swinging eventually sweeps the whole circle around him.
- The hideout keeps your life, mana, energy shield and both flasks full, the way
  a town does in Path of Exile.

### Changed

- New characters start at level 1 instead of level 65, and the climb now runs
  the whole way to 100. The Atlas starts at area level 8 and the highest tier
  sits at 92, so the first map is a fair fight for someone just out of
  character creation instead of a shove into the deep end. Life and mana from
  levelling, and points on the passive tree, are spread across the longer
  climb rather than handed out all at once, so a level still feels like
  something happened.
- Ember Bolt pauses between bolts when you hold the button. Its cooldown used to
  sit under its own wind-up, so holding the button chained casts nose to tail and
  only the first bolt ever looked like it cost anything. Each bolt now starts
  from rest, and the DPS on the tooltip quotes the rate you actually get rather
  than the one the wind-up alone implied.
- The fire in the main menu is many small embers instead of a few fat ones, so
  it reads as flame rather than as a lamp behind glass.
- Portals are a tear rather than a lit oval: a ragged cyan arc round a hole that
  goes black in the middle, with broken shards turning slowly inside it.
- Boulders stand at the edge of a map now instead of inland, and the rock is
  darker, so a cave reads as a cave without a cliff growing between you and your
  own character.
- Melee alternates two real slashes now. The second is the first swing carried
  round onto a downward diagonal, so hitting twice reads as two cuts instead of
  a sword swing followed by a punch.
- Character select and creation show each class in its starting kit, standing
  on the painted floor at the angle the hall was painted from, with fire burning
  in the braziers behind him.

### Fixed

- Plate armour is metal again instead of a black cut-out. A metal surface has no
  diffuse colour of its own - all it can show is what is around it to reflect -
  and there was nothing around it, so the steel came out black wherever the sun
  did not land square on it. The scene now carries a sky and a ground for it to
  catch.
- A cast plays at the speed it actually casts at. The clip ran at its authored
  rate whatever the wind-up was, so a quick spell only ever showed the first
  third of the motion and the bolt left a hand that was still lifting; held
  down, it looked like the skill was firing instantly. It now finishes on the
  hit and settles back to idle.
- Skills can be dragged between the numbered slots again. The icon itself was
  being picked up instead of the slot under it.
- The ground no longer flickers black squares where it meets the rocks.
- Pressing R stopped emptying your inventory and your equipment. It was a
  leftover greybox key that replaced the character with an empty one and then
  saved it.
- Keys typed into a text field (a bug report, the vendor's highlight search) no
  longer walk, cast or open panels.
- The skill picker offers only your own class's free attack, not the other
  classes' Strike, Snap Shot and Ember Spark.
- An equipped item can be dropped on the ground by releasing it outside the
  inventory panel.
- The HUD no longer redraws thirty times a second while nothing on it changes.

## [0.1.0] - 2026-07-30

Alpha. A save may not survive an update yet.

### Added

- Bodies fall over when they die: Havok drives a ragdoll off the character and
  creature skeletons, and corpses lie where they land for six seconds.
- A monster shows the hit it just took, and a bolt leaves the casting hand
  rather than the middle of the chest.
- Sound has distance and a room: a far cue is quieter and duller, and how much
  it rings is the biome's, so a Vaal hall answers and open sand does not.
- Report a Bug and Feedback in the pause menu, both filing a pre-filled GitHub
  issue with the build attached.
- The game installs from the browser and keeps what it has downloaded.
- Torch warmth is a slider, the graphics tab has a reset, and the Life and Mana
  numbers can be switched off.
- New characters start with gold, enough to open the shop with.

### Changed

- The game is set in its own typefaces, Cinzel for titles and EB Garamond for
  anything that is a sentence.
- Escape actually stops the world instead of saying "Paused" while a fight
  carries on behind the panel.
- The run keeps its pace through a turn, and a body standing still settles into
  a slower breath.
- The wheel zoom is slower and speed-limited, and every notch still counts.
- Loading plates are vignetted, the minimap fog feathers, and the menu's fire
  burns slower with sparks coming off it.

### Fixed

- Names stay over the heads they belong to at every zoom and while running.
- The item tooltip lets go when the cursor leaves, whatever the sim did to the
  item underneath it.
- The tab title says where you are.
- The life and mana globes lost the hairline across their middle.
- Walking into the hideout no longer plays six portals shut under the plate.
