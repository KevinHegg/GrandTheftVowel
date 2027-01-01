# Grand Theft Vowel

[Play Grand Theft Vowel](https://kevinhegg.github.io/GrandTheftVowel/)

Steer down a neon boulevard and steal letters to spell words before the fuel runs out. Play in landscape. Turning the phone upright pauses the game and opens the instruction cards.

## On the road

- Drag left or right to steer. Pull down to brake. Release to recenter.
- Tap a target, a crossing chicken or pedestrian, or individual letters on marquees, storefronts, food carts and license plates. Each letter can be taken once. Tap both Zs in JAZZ CLUB to steal JAZZ. Tapping a city sign holds it still briefly so you can take adjacent letters.
- Tap the cannon for the nearest letter or drag it to aim. Drive into targets to collect them. Rammed vowels earn double points.
- Watch for skaters and pedestrians crossing in opposite directions. Tap either grocery cart tile or drive into the basket to take both if you have room.
- Motorcycles overtake you, then ease off. Shoot the rare letter on the rider’s jacket or steer into the bike for a double-value tile.
- Tap the bomb to collect up to three letters. Bank a word to reload it.

## At the trays

Tap or drag tiles between the six-slot bin and the nine-slot word row. Drag sideways to reorder. Each move slows the road and fuel use to a quarter of normal for four seconds. A star matches any one letter and scores zero. Bank turns green when the word is valid. A little movement counts as a tap. Drag across rows to place a tile, or out past the trays to convert it to fuel. Release when the tile turns green. Bring it back to its original spot to cancel.

Clear empties only the row you tap and earns no fuel. Undo lasts 2.4 seconds or until you put something in that row. For a quick play, clear the bin, shoot J, A, Z, Z, then tap those four tiles into the empty word row and bank them.

The random letter bag contains 12 vowels in 46 letters. Both trays start empty. The three nearest letters form a scrambled short word. City storefronts, marquees, the other road targets and the letters in the sky vary across games. JAZZ CLUB stays early in the route.

## Sound

Audio begins with play. Traffic continues through slow motion. The engine follows the car’s speed and dips toward idle during sign taps. On the bridge, traffic fades into wind. At splashdown, a muffled underwater wash fades out with the battery. The speaker button mutes all game audio and remembers your choice on this device.

## The bridge

The flag shows your distance to the jump. Reach 400 m before the tank runs dry. You can shoot J, U, M and P separately as the bridge ends and keep shooting those same letters in the air. Ten more targets appear at takeoff.

After launch, the meter counts down seven seconds in the air and thirteen underwater. Tap the bubbles that fish blow as you sink. Moving tiles still slows time. Flicking tiles can buy up to five extra seconds in total. Only words banked before the countdown ends score points.

The headlights dim across the board as the battery drains. Reduced motion skips the last flickers. The scorecard lists words by points. Share Score sends a single link or copies it when the share sheet is unavailable. Opening the link displays an illustrated scorecard and a Play button. Messaging apps can preview the game artwork. The link carries points, word count, distance, best word and its value. Shared results are for fun and never update personal records.

## Run locally

Serve this directory as a static site. For example, run `python3 -m http.server 8000` and open http://localhost:8000/. There are no build steps. The game saves the best score and pace locally.

Run the checks with `node tests/game.cjs` and `node tests/screen.cjs`. They exercise the simulation and interface logic with a mock browser.

## Assets

The city ambience was generated for this game, then crossfaded and compressed into a loop. The engine, wind and game effects use Web Audio. The game uses the Griphlex 044 letter values and the Cruxword play dictionary for words of three to nine letters. Font notices are in Barlow-OFL.txt, open-sans.txt and Apache-2.0.txt.
