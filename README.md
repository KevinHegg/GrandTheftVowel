# Grand Theft Vowel

[Play Grand Theft Vowel](https://kevinhegg.github.io/GrandTheftVowel/)

Steer down a neon boulevard and steal letters to spell words before the fuel runs out. Play in landscape. Turning the phone upright pauses the game and opens the instruction cards.

## On the road

- Drag left or right to steer. Pull down to brake. Release to recenter.
- Tap a target, a crossing chicken or pedestrian, or an individual glowing letter on a marquee. Each sign letter can be collected once.
- Tap the cannon for the nearest letter or drag it to aim. Drive into targets to collect them. Rammed vowels earn double points.
- Tap the bomb to collect up to three letters. Bank a word to reload it.

## At the trays

Tap or drag tiles between the six-slot bin and the nine-slot word row. Drag sideways to reorder. Each move slows the road and fuel use to a quarter of normal for four seconds. A star matches any one letter and scores zero. Bank turns green when the word is valid. Flick a tile past the word row to convert its value into fuel.

## The bridge

The flag shows your distance to the jump. Reach 400 m before the tank runs dry. Leave some room in the bin for the ten letters that appear at takeoff.

After launch, the meter counts down seven seconds in the air and thirteen underwater. Tap the bubbles that fish blow as you sink. Moving tiles still slows time. Flicking tiles can buy up to five extra seconds in total. Only words banked before the countdown ends score points.

## Run locally

Serve this directory as a static site. For example, run `python3 -m http.server 8000` and open http://localhost:8000/. There are no build steps. The game saves the best score and pace locally.

Run the checks with `node tests/game.cjs` and `node tests/screen.cjs`. They exercise the simulation and interface logic with a mock browser.

## Assets

The game uses the Griphlex 044 letter values and the Cruxword play dictionary for words of three to nine letters. Font notices are in Barlow-OFL.txt, open-sans.txt and Apache-2.0.txt.
