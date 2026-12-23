# Genkan

A calm new tab for Chrome. A slow night scene, a clock, a search box and your bookmarks. That's about it.

Free, open source (MIT), and it works in Chrome on a computer. No accounts, no ads, no tracking.

[**Add it to Chrome**](https://chromewebstore.google.com/detail/genkan/okeaaihnpnbocjalcpfbobiciekfdeai)

![Genkan's new tab: a sunset over the hills with the clock, a greeting, the search box and a row of bookmarks](media/hero.png)

*Genkan (玄関) is the entryway of a Japanese home, where you take your shoes off before heading in. Felt like the right name for the first page you see.*

## Contents

- [What you get](#what-you-get)
- [Install](#install)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Questions](#questions)
- [Privacy](#privacy)
- [Contributing](#contributing)

## What you get

### Pictures and colours

Every new tab shows the next picture in the set. Or have it change every hour or every day, or keep the one you like. Click a picture in settings to show it straight away.

Six colour tints change the whole look in one go: Amber, Moon, Sakura, Matcha, Dusk and Ink. Pick None to keep the picture as it is.

You can add your own pictures or short videos (up to 50 MB) in settings, under **Background**. They stay on your computer.

At night the page gets a bit dimmer and warmer by itself. Don't want that? Set **After dark** to **Leave it**.

![The same scene with no tint, then each tint in turn](media/tints.gif)

### Layouts

Four places for the clock and search box to sit: **Wake** (in the middle), **Corner**, **Rail** and **Horizon**. Press `Shift` `L` to flick through them.

![The four layouts, one after the other](media/layouts.gif)

### Openings and motion

Pick how the picture fades in when a tab opens: Gentle, Soft focus, Dream, Dawn, Breath, Moonrise, Develop, Starlight. Or None, if you'd rather it just be there.

Once it's up, a bit of movement keeps it alive. Think drifting clouds, glowing lights, twinkling stars, haze, dust, the odd meteor, fireflies and passing shadows. You can add a film grain, or step the motion at 30 frames a second so it looks more like old film than video. Turn each one on or off and slide how strong it is. Four presets set the lot in one go: **Still**, **Calm**, **Alive** and **Everything**. You start on Calm.

If your computer's set to reduce motion, Genkan keeps still.

![A new tab opening with the Dream transition](media/opening.gif)

### Search

Press `Space`, or just start typing anywhere on the page. Bookmarks that match come up first, then search suggestions. Search with Google, DuckDuckGo, Bing, Brave, Startpage or Kagi, or paste in a link of your own.

The suggestions come from Google. Pick another search engine and they start switched off, but you can turn them back on.

### Bookmarks

Your go-to sites sit under the search box as little icons. Press `1` to `9` to open one, or type a bit of its name.

Add, rename, move and remove them in settings. No file editing. Each one gets the site's own logo when there is one. Or pick from thousands of icons (Brands, Remix, Font Awesome and Tabler), or paste a picture link. Show them in colour or mono, in four sizes from Small to Huge. Names can be always on, on hover, never, or left to Genkan (**Auto**).

**Import top sites** brings in the sites you visit most, if you let Chrome share them.

![The bookmark editor in settings](media/menu-bookmarks.png)

### Settings

Press `,` or click the little gear in the corner. Every change shows up live, and `Ctrl` `Z` takes it back.

There are seven sections: Background, Motion, Layout, Text, Search, Bookmarks and More. Under **Text** you can write your own message and tab title, swap in your own tab icon, and add any Google Font by name. **Layout** has the clock too: its language, 12 or 24 hours, and a full, short or hidden date.

Your settings follow you to any computer where you're signed in to Chrome. Under **More**:

- **Save file** keeps your settings and added pictures in one file.
- **Load file** brings them back.
- **Reset all** starts you fresh.

Videos stay in the browser you added them to.

![Settings open on the Background tab, with the live preview on the left](media/settings.png)

### Welcome

The first time you open a new tab, a short welcome helps you set it up in five steps: your sites, your picture, how much moves, your type and your search. A small live copy of the page shows each change as you go. Skip any step, or the whole thing. It never shows again after that.

![The five-step welcome](media/welcome.gif)

## Install

### From the Chrome Web Store

1. Open [Genkan on the Chrome Web Store](https://chromewebstore.google.com/detail/genkan/okeaaihnpnbocjalcpfbobiciekfdeai).
2. Click **Add to Chrome**.
3. Open a new tab.

### By hand (for tinkerers)

This way comes with the pictures already in.

1. Download the zip that starts with `genkan-` from the [latest release](https://github.com/DanBierre/Genkan/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the unzipped folder.
4. Open a new tab.

Or clone this repo, put some pictures in `wallpapers/` (see below), and load that folder the same way.

## Keyboard shortcuts

| Key | What it does |
|---|---|
| `,` | Open or close settings |
| `Esc` | Close settings, or clear the search |
| `Space` | Jump to search |
| Any letter | Start a search with it |
| `↑` `↓` | Pick a bookmark or suggestion |
| `Enter` | Go |
| `1`–`9` | Open a bookmark |
| `Shift` `L` | Next layout |
| `Shift` `F` | Next font |
| `Ctrl` `Z` | Undo a change, in settings |

## Questions

**Will it slow Chrome down?**
Shouldn't. It only runs when you open a new tab. If you'd like it as light as possible, pick the **Still** preset under Motion.

**How do I get my old new tab back?**
Open `chrome://extensions` and turn Genkan off, or remove it. Your new tab goes back to normal.

**Can it see my browsing history?**
No. The only thing it can read is your most-visited sites, and only if you click **Import top sites** and say yes. It reads them once.

**Does it work in other browsers?**
It's made for Chrome on a computer. I haven't tried it anywhere else.

**Can I use my own pictures?**
Yep. Add them in settings, under **Background**. Pictures and videos up to 50 MB each.

## Privacy

No accounts, ads or analytics. Your settings stay in your browser, and Chrome sync carries them to your other computers.

A few things do go out:

- What you type in the search box goes to Google, so it can suggest searches. You can turn that off under **Search**.
- Bookmark icons come from Chrome's saved site icons. When you add or edit one, Genkan also asks DuckDuckGo, Iconify and the site itself.
- The starting font is inside Genkan. Any other Google Font you pick loads from Google, and so do letters the starting one doesn't have, like Japanese. The welcome and the **Text** section load the whole list, to show you each one.

The [privacy policy](store/privacy.md) has the full list.

## Contributing

Pull requests are welcome. Genkan is pretty much done, so there's no roadmap, but if you've made something you reckon others would like, send it over.

A few things to keep it the way it is:

- **Keep it plain.** Plain HTML, CSS and JavaScript, no build step and no new libraries.
- **Keep it calm.** Nothing that flashes, nags or tracks anyone.
- **Try it first.** Load it with **Load unpacked**, open a few tabs and run `node --test`.
- **Small is good.** One change per pull request is easier to look over.

Found a bug? Open an issue and I'll have a look when I can, no promises on how fast. Or email me at hello@getshoji.app.

### Make it yours

- **Pictures.** Drop your own into `wallpapers/`, named `1.jpg` to `8.jpg`, or change the list in `config.js`. They stay on your computer and out of git.
- **Fonts.** Pick from the built-in list, add a Google Font or an installed font in settings, or put a font file in `fonts/` and add its name to `config.js`.
- **Defaults.** `config.js` holds the starting bookmarks, search engine and look. Anything you change in settings wins over it.
- **Store build.** `python tools/pack.py` makes the Chrome Web Store zip, with the original scenes and starter bookmarks swapped in.
