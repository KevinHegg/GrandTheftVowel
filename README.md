# Grand Theft Vowel

[Play Grand Theft Vowel](https://kevinhegg.github.io/GrandTheftVowel/)

Steer down a neon boulevard and steal letters to spell words before the fuel runs out. Play in landscape. Turning the phone upright pauses the game and opens the instruction cards.

Free drives start at **Scenic**. Tap Pause to choose Scenic, Cruise or Fast. The game remembers your choice on this device.

## Crews and Daily Heist

Tap **Crews** beside the score or on the portrait screen. Enter a crew name and nickname, then use **Invite friends**. Friends can open the invite or paste it under **Have an invite?** or **My crews** in the Home Screen app. Anyone with the invite can join and see the board. No email or account is required. Keep using the same browser or installed app. Clearing site data loses the local player key.

**Play Daily Heist** gives every crew the same route at **Scenic** speed. Everyone gets the same letters, shop names, bikes, flight and fish draws. A new route opens at midnight Eastern. Try as often as you like. Your highest completed score counts. Today, This week (Monday onward) and All time each show your best run in that period. Tied players share a rank. Free drives stay random and unranked.

The score service stores crew names, player keys, nicknames and best daily scores in Cloudflare D1. Scores are self-reported for friendly competition. The game retries a pending best score when you reopen the board. Yesterday’s challenge closes 30 minutes after midnight for runs already underway. Scorecard links never include a crew invite or submit a score.

## On the road

- Drag left or right to steer. Pull down to brake. Release to recenter.
- Tap a target, a crossing chicken or pedestrian, or individual letters on marquees, storefronts, food carts and license plates. Each letter can be taken once. Tap both Zs in JAZZ CLUB to steal JAZZ. Tapping a city sign slows the street briefly so you can take adjacent letters.
- Tap the cannon for the nearest letter or drag it to aim. Drive into a target to toss its letter into the middle. Tap it as it falls to collect it without firing, or let it go. Rammed vowels earn double points.
- Watch for skaters and pedestrians crossing in opposite directions. Tap either grocery cart tile or drive into the basket to knock both loose and choose which to keep.
- Motorcycles overtake you, then ease off. Shoot the rare letter on the rider’s jacket or steer into the bike for a double-value tile.
- Tap the bomb to collect up to three letters. Bank a word to reload it.

## At the trays

The six BIN slots and nine WORD slots stay put. New letters fill the leftmost empty BIN slot. Tap a tile to fill the first gap in the other row, or drag it to a specific slot. Drop onto an occupied slot to swap just those two tiles.

Bank checks WORD first, then BIN. In each row it highlights the leftmost valid group of 3–9 touching letters. Leave a gap between words. Each tap scores and removes only that group. For example, with `CAT · DOG`, tap Bank twice to score both. Touching letters are checked as one whole word. A word of 6, 7, 8 or 9 letters earns a bonus of 2, 3, 5 or 8 points respectively.

Each move slows the road and fuel use to a quarter of normal for four seconds. A star matches any one letter and scores zero. Bank turns green when the word is valid. A little movement counts as a tap. Drag across rows to place a tile, or out past the trays to convert it to fuel. Release when the tile turns green. Bring it back to its original spot to cancel.

Clear converts just that row to fuel at one second per point, up to the tank limit. Undo returns the tiles and reverses the fuel credit for up to 2.4 seconds, until the row refills or the car takes off. With no word ready in WORD, shoot J, A, Z, Z into an empty BIN. Tap Bank once to score 32 points directly from BIN.

The random letter bag contains 12 vowels in 46 letters. Both trays start empty. The three nearest letters form a scrambled short word. City storefronts, marquees, the other road targets and the letters in the sky vary across games. JAZZ CLUB stays early in the route.

## Sound

Audio begins with play. Traffic continues through slow motion. The engine follows the car’s speed and dips toward idle during sign taps. At 12 seconds of fuel, the gauge turns red and pulses in time with the warning tone. The beat speeds up and the pitch rises as the tank empties. The gauge still pulses on mute. Refuel above 12 seconds or jump the bridge to stop the warning. On the bridge, traffic fades into wind. At splashdown, a muffled underwater wash fades out with the battery. The speaker button mutes all game audio and remembers your choice on this device.

## The bridge

The flag shows your distance to the jump. Reach 400 m before the tank runs dry. You can shoot J, U, M and P separately as the bridge ends and keep shooting those same letters in the air. Ten more targets appear at takeoff.

After launch, the meter counts down seven seconds in the air and thirteen underwater. Tap the bubbles that fish blow as you sink. Moving tiles still slows time. Flicking tiles or clearing a row can buy up to five extra seconds in total. Only words banked before the countdown ends score points.

The headlights dim across the board as the battery drains. Reduced motion skips the last flickers. The scorecard lists words by points. Share Score sends a single link or copies it when the share sheet is unavailable. Opening the link displays an illustrated scorecard and a Play button. Messaging apps can preview the game artwork. The link carries points, word count, distance, best word and its value. Shared results are for fun and never update personal records.

## Run locally

Serve this directory as a static site. For example, run `python3 -m http.server 8000` and open http://localhost:8000/. There are no build steps. The game saves the best score and pace locally.

Run the checks with `node tests/game.cjs`, `node tests/crews.cjs` and `node tests/screen.cjs`. They exercise the simulation and interface logic with a mock browser.

## Assets

The city ambience was generated for this game, then crossfaded and compressed into a loop. The engine, wind and game effects use Web Audio. The game uses the Griphlex 044 letter values and the Cruxword play dictionary for words of three to nine letters. Font notices are in Barlow-OFL.txt, open-sans.txt and Apache-2.0.txt.
