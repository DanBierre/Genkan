# Genkan

A calm new tab for Chrome. A slow night scene, a clock, a search box and your bookmarks. That's about it.

No accounts, no ads, no analytics. Plain HTML, CSS and JavaScript, with no build step.

![Genkan's new tab: a night scene with the clock, a greeting and the search box](media/hero.png)

*Genkan (玄関) is the entryway of a Japanese home, where you take your shoes off before heading in. Felt like the right name for the first page you see.*

## Contents

- [Pictures and tints](#pictures-and-tints)
- [Layouts](#layouts)
- [Openings and motion](#openings-and-motion)
- [Search](#search)
- [Bookmarks](#bookmarks)
- [Settings](#settings)
- [Welcome](#welcome)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Install](#install)
- [Make it yours](#make-it-yours)
- [Privacy](#privacy)
- [Contributing](#contributing)

## Pictures and tints

Each new tab shows the next picture in the set. Or move on every hour or every day instead, and click a picture in settings to show it now. Six colour tints recolour the lot at once: Amber, Moon, Sakura, Matcha, Dusk and Ink. Or pick None and keep the picture as it is.

Add your own pictures or short videos (up to 50 MB) in settings, under **Background**. They stay on your computer.

At night the page goes a bit dimmer and warmer by itself. Don't want that? Set **After dark** to **Leave it**.

![The same scene with no tint, then each tint in turn](media/tints.gif)

## Layouts

Four places for the clock and search box to sit: **Wake** (centred), **Corner**, **Rail** and **Horizon**. Press `Shift` `L` to flick through them.

![The four layouts, one after the other](media/layouts.gif)

## Openings and motion

How the picture comes up when a tab opens: Gentle, Soft focus, Dream, Dawn, Breath, Moonrise, Develop, Starlight, or None if you'd rather it just be there.

Once it's up, a little motion keeps it alive: drift, glow, twinkle, haze, dust, parallax, film grain, the odd meteor, fireflies and passing shadows. **Film** steps the motion at 30 frames a second, so it reads like film instead of video. Switch each one on or off, and slide how strong it is. The **Still**, **Calm**, **Alive** and **Everything** presets set them all in one go.

If your computer is set to reduce motion, Genkan keeps still.

![A new tab opening with the Dream transition](media/opening.gif)

## Search

Press `Space`, or just start typing anywhere on the page (the shortcut keys below still do their own thing). Search with Google, DuckDuckGo, Bing, Brave, Startpage or Kagi, with suggestions as you go. You can change the hint in the box too.

![Typing a search into the search box](media/search.png)

## Bookmarks

Your go-to sites sit under the search box as tidy icons. Press `1` to `9` to open one, or `b` to search them by name.

![Bookmark search narrowing down to one site](media/bookmark-search.png)

Add, rename, reorder and remove them in settings. No file editing needed. Each one gets the site's own logo when there is one. Or open it and pick from thousands of icons (Brands, Remix, Font Awesome and Tabler) in a big grid, or paste a picture link. Show them in colour or mono, in four sizes from Small to Huge, with names always on, on hover, never, or left to Genkan (**Auto**). **Import top sites** brings in the sites you visit most, if you let Chrome share them.

![The bookmark editor in settings](media/menu-bookmarks.png)

## Settings

Press `,` or click the little gear in the corner to open the settings. Every change previews live, so you can see it before you commit. Picks save in your browser and win over `config.js`.

Sections: Background, Motion, Layout, Text, Search, Bookmarks and Shortcuts. Under **Text** you can write your own message and tab title, swap in your own tab icon, and add any Google Font by name.

Your settings follow you to any computer where you're signed in to Chrome. Under **Search**, **Save file** keeps your settings and added pictures in one file, **Load file** brings them back, and **Reset all** starts you fresh. Videos stay in the browser they were added to.

![Flicking through each section of the settings](media/menu.gif)

## Welcome

The first time you open a new tab, a short welcome helps you set it up in five steps: your sites, your picture, how much moves, your type and your search. A small live copy of the page shows each change as you go. Skip any step, or the whole thing. It never shows again after that.

![The five-step welcome](media/welcome.gif)

## Keyboard shortcuts

| Key | What it does |
|---|---|
| `,` | Open or close settings |
| `Esc` | Close settings, or clear the search |
| `Space` | Jump to search |
| Any other key | Start a search with it |
| `↑` `↓` | Pick a search suggestion |
| `Enter` | Go |
| `b` | Search your bookmarks |
| `1`–`9` | Open a bookmark |
| `Shift` `L` | Next layout |
| `Shift` `F` | Next font |
| `x` `x` | Close the tab |

## Install

Get it from the [Chrome Web Store](https://chromewebstore.google.com/detail/okeaaihnpnbocjalcpfbobiciekfdeai), or load it yourself. The easy way comes with the pictures already in:

1. Download `genkan-1.0.1.zip` from the [latest release](https://github.com/DanBierre/Genkan/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder.
4. Open a new tab.

Or clone this repo, put some pictures in `wallpapers/` (see below), and load that folder the same way.

## Make it yours

- **Pictures.** Drop your own into `wallpapers/`, named `1.jpg` to `8.jpg`, or change the list in `config.js`. They stay on your computer and out of git.
- **Fonts.** Pick from the built-in list, add a Google Font or an installed font in settings, or put a font file in `fonts/` and add its name to `config.js`.
- **Defaults.** `config.js` holds the starting bookmarks, search engine and look. Anything you change in settings wins over it.
- **Store build.** `python tools/pack.py` makes the Chrome Web Store zip, with the original scenes and starter bookmarks swapped in.

## Privacy

No accounts, ads or analytics. Your settings stay in your browser, and Chrome sync carries them to your other computers. A few things do go out, like search suggestions and site icons, and the [privacy policy](store/privacy.md) lists them all.

## Contributing

Pull requests are welcome. Genkan is pretty much done, so there's no roadmap, but if you've made something you reckon others would like, send it over.

A few things to keep it the way it is:

- **Keep it plain.** HTML, CSS and JavaScript, no build step and no new libraries.
- **Keep it calm.** Nothing that flashes, nags or tracks anyone.
- **Try it first.** Load it with **Load unpacked**, open a few tabs and run `node --test`.
- **Small is good.** One change per pull request is easier to look over.

Found a bug? Open an issue and I'll have a look when I can, no promises on how fast.
