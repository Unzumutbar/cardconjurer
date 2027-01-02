# Card Conjurer
Card Conjurer was created by a passionate Magic the Gathering player and grew to become probably the most popular online card generator known to the game.
In November of 2022, Wizards of the Coast served the original creator and webhost of the site with Ceas and Desist paperwork, forcing the site offline.
This repository is for the purpose of making the application usable on your local machine and maintaining templates in perpetuity.
## What this fork adds
This is a fork of [joshbirnholz/cardconjurer](https://github.com/joshbirnholz/cardconjurer) with more frames and tools:

**Automatic frames** (choose one under "Automatically update frame", below the tabs)
- "Add a 1/8th inch margin" adds a margin for printing to every frame in that list, and removes it again
- "Frame color" sets the colors by hand, for example for your own tokens. Otherwise they come from the mana cost, the text of lands or, for imported tokens, the import.
- "Apply frame now" builds the chosen frame again, for example for a saved card
- "Edit list" hides the frames you don't use from this list and the batch import, and shows them again
- Borderless and Borderless (Alt). Borderless (Alt) has its own layouts for Sagas (also those that are creatures), Classes, Cases, split cards (also with fuse), Rooms, aftermath and flip cards, level up, prototype and mutate cards, planeswalkers, battles, Adventures, Omens, Prepare, Spree, Station, transforming and modal double-faced cards, tokens and emblems.
- Samurai (NEO), with layouts for Sagas, planeswalkers, battles, Adventures, Prepare and Station
- Oil Slick (ONE), with layouts for Sagas, Classes and modal double-faced cards
- Eternal Night (MID), Double Feature (DBL), Fang (VOW), ZNR and BFZ Expeditions, and Mystical Archive (STA)
- Pride versions of the borderless frames, the Expeditions and the Mystical Archive
- Pride ZNR Expeditions also as a borderless frame, in two versions with less or more stone
- Pride Borderless (Alt) without a text box, for example for lands: the type line is at the bottom, right above the Pride border
- Pride Tokens: textless, or with a short text box as soon as the card has rules text. The title shows both colors of two-colored tokens, and the art fills the whole card including the margin.

**Frames to add by hand** (in the frame list of the Frame tab)
- Oil Slick Basic (ONE), under Custom > Showcase Frame Variants: full-art basic lands in the style of the Edge of Eternities basics, with the colors and the flat black bottom of the Oil Slick frames. Includes multicolored, colorless and land versions.
- Marker Card (Borderless), under Tokens: with the black bottom of the other borderless frames, or with art on the whole card. Works with the 1/8th inch margins.

**Import**
- Import an exact printing, for example `War Room [CMR] {361}`
- Import a list of cards one after another, adjusting the art of each one
- Use your own art from the `local_art` directory by its file name

**Art**
- Paint the art over the frame with a brush or magic wand, or add a cutout
- Align, flip and fit the art, change its colors, fill empty areas with a blurred copy, and undo changes
- Lock the artist, so that importing a card or changing the art keeps the name you entered

**Other**
- Use the same font size for all abilities of a planeswalker
- Search your saved cards, and sort them by name or by last saved
- Cards are saved in a larger storage than the previous 5MB, and images can be kept as files

### Known limits
- Split cards, Rooms, flip and aftermath cards only show one of their halves with the automatic frames listed above, except Borderless (Alt), which shows both. Both halves share one art image: the one from Scryfall already has both pictures next to each other.
- Showcase frames without a planeswalker or battle layout use the borderless one for these cards.
- Changing the colors of the art and the blurred background may not work in Safari. Use Chrome, Edge or Firefox instead.

## Setup
- Download the Zip with CODE > Download Zip above and extract it, or clone this repo. It needs more than 5GB of disk space, and a clone needs several GB more. `git clone --depth 1` keeps that smaller.
- Windows: run `launcher.exe`
- macOS and Linux: install Python 3, open a terminal in the directory of this repo and run `python3 launcher.py`. This also works on Windows, with `python launcher.py`. (`launcher-macos` and `launcher-linux` are older versions, which can't copy your images to the `local_art` directory.)
- Your browser opens http://localhost:8080. Keep the launcher running while you use the app.
- You could also set up Card Conjurer in a more traditional method using WAMP, Docker, XAMPP, etc.

After an update, start the launcher again. If something looks broken, reload the page with Ctrl+F5 (Cmd+Shift+R on macOS).


[![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg?longCache=true&style=popout)](https://www.paypal.me/kyleburtondonate
) ← Help out Card Conjurer's original creator, Kyle. We love you buddy.


## Start with Docker (http://localhost:4242/)

<details>
  <summary>Install Make on Ubuntu</summary>

  ```bash
  $ sudo apt update
  ```

  check is make installed

  ```bash
  $ make -version
  ```

  after run this command, you got the following error? 
  
  - **bash: /usr/bin/make: No such file or directory**

  then follow with the next step, otherwise skip the next commands

  ```bash
  $ sudo apt install make
  ```

### Troubleshooting's? 
 * Follow this guide https://linuxhint.com/install-make-ubuntu/
</details>

<details>
  <summary>Install Make on Mac</summary>

  check is make installed

  ```bash
  $ make -version
  ```

  after run this command, you got the following error? 
  
  - **zsh: command not found: make**

  then follow with the next step, otherwise skip the next commands

  ```bash
  $ (sudo) brew install make
  ```
</details>

<details>
  <summary>Install Make on Windows</summary>

  Follow this Guide
  https://sp21.datastructur.es/materials/guides/make-install.html#windows-installation
</details>

* go to the downloaded/ cloned folder with your terminal/ powershell (windows) and run the following command

```bash
$ make start
```

Open your Browser with the following URL 

http://localhost:4242/

### Important

Be sure, that you are running Docker Desktop under Windows or Mac before you can run the make command.

## Using Local Images

When you run the app with `launcher.exe` or `launcher.py`, images you select, drop or paste in the card creator are copied into the `local_art` directory of this repo, and the card only contains their path. Existing files are never replaced, and an image that is already in there (also in a subdirectory) is used instead of being copied again.

If you import a card by a file name such as `War Room [CMR] {361} (Milivoj Ćeran).png` and the `local_art` directory has an image with exactly this name (the ending can be left out), that image is used as the art instead of the one from Scryfall.

To make many cards at once, enter a list of such names on the Import/Save tab. Each card opens in the Art tab, and "Save & Next" downloads the image, saves the card and goes on with the next one.

With Docker or another web server the images are saved inside the cards. You can avoid this by putting the image files in the `local_art` directory yourself. Then, when selecting the image in the Art tab of the card creator, instead of uploading the image you can type the file name in the "Via URL" field.

For example if you add the file:
`cardconjurer/local_art/my_art.jpg`

You can load it in the "Via URL" box by typing:
`my_art.jpg`
then hitting enter.
