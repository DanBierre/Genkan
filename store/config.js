// Your starting settings. Edit, save, then open a new tab to see the change.
// The settings menu (press , on the page) saves its picks in this browser, and those win over this file.
// "Reset to config.js" at the bottom of the menu goes back to what's here.
const CONFIG = {
  title: "New Tab",
  message: "What are you up to today?",
  // Press Shift F on the page to cycle; that choice sticks. ":300" sets the weight (thinner or bolder).
  // Add your own font in any of these ways:
  //   a Google Font name:            "Yuji Syuku"
  //   a font installed on this PC:   "Yu Mincho"
  //   a font file put in /fonts:     "MyFont.woff2" (.woff2, .woff, .ttf or .otf)
  fonts: [
    "M PLUS 1:200", "Shippori Mincho", "Zen Old Mincho", "Noto Serif JP:300", "Zen Kaku Gothic New:300",
    "Kaisei Opti", "Kiwi Maru:300",
  ],

  wallpapers: ["2.jpg", "1.jpg", "3.jpg", "4.jpg", "5.jpg", "6.jpg", "7.jpg", "8.jpg"], // files in /wallpapers, shown in order
  wallpaperChange: "tab", // tab | hour | day: when the next wallpaper shows

  // None | Amber | Moon | Sakura | Matcha | Dusk | Ink: one colour grade for every wallpaper.
  tint: "None",

  // mono | colour: how bookmark icons show on the page.
  bmColour: "colour",


  // Keys (when not typing): , settings, Space search, b search bookmarks, 1-9 open that bookmark, Shift L next layout, Shift F next font, x x close tab.

  // wake | corner | rail | horizon. Press Shift L on the page to cycle; that choice sticks until you press it again.
  layout: "corner",
  // Any of: drift glow twinkle haze dust parallax film grain meteors fly shadow. Remove one to turn it off.
  // "film" runs everything at 30fps, "fly" is fireflies, "shadow" is cloud shadows.
  // The light ones are on by default. glow twinkle haze dust grain shadow are heavy on slow PCs, so they're opt-in.
  motion: ["drift", "parallax", "film", "meteors", "fly"],
  // gentle | haze | dream | dawn | breath | iris | develop | stars | none: how the picture comes up when a tab opens. "haze" is Soft focus, "iris" is Moonrise, "stars" is Starlight.
  load: "gentle",

  searchPlaceholder: "Search",
  bookmarkPlaceholder: "Search bookmarks",
  searchUrl: "https://www.google.com/search?q=",

  // Sites shown as icons. Leave "icon" out and Genkan finds the site's own icon.
  bookmarks: [
    { name: "Google", url: "https://www.google.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22currentColor%22%20d%3D%22M6%2012a6%206%200%200%200%2011.659%202H12v-4h9.805v4H21.8c-.927%204.564-4.962%208-9.8%208c-5.523%200-10-4.477-10-10S6.477%202%2012%202a9.99%209.99%200%200%201%208.282%204.393l-3.278%202.295A6%206%200%200%200%206%2012%22%2F%3E%3C%2Fsvg%3E" },
    { name: "YouTube", url: "https://www.youtube.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m10%209l5%203l-5%203ZM3%209a4%204%200%200%201%204-4h10a4%204%200%200%201%204%204v6a4%204%200%200%201-4%204H7a4%204%200%200%201-4-4Z%22%2F%3E%3C%2Fsvg%3E" },
    { name: "Gmail", url: "https://mail.google.com/" },
    { name: "Maps", url: "https://maps.google.com/" },
    { name: "Wikipedia", url: "https://www.wikipedia.org/" },
    { name: "Reddit", url: "https://www.reddit.com/" },
    { name: "GitHub", url: "https://github.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%3E%3Cpath%20d%3D%22M16%2022.027v-2.87a3.37%203.37%200%200%200-.94-2.61c3.14-.35%206.44-1.54%206.44-7a5.44%205.44%200%200%200-1.5-3.75a5.07%205.07%200%200%200-.09-3.77s-1.18-.35-3.91%201.48a13.4%2013.4%200%200%200-7%200c-2.73-1.83-3.91-1.48-3.91-1.48A5.07%205.07%200%200%200%205%205.797a5.44%205.44%200%200%200-1.5%203.78c0%205.42%203.3%206.61%206.44%207a3.37%203.37%200%200%200-.94%202.58v2.87%22%2F%3E%3Cpath%20d%3D%22M9%2020.027c-3%20.973-5.5%200-7-3%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E" },
  ],
};
