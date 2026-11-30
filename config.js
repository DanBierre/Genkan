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
    { name: "Gmail", url: "https://mail.google.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22currentColor%22%20d%3D%22M24%205.457v13.909c0%20.904-.732%201.636-1.636%201.636h-3.819V11.73L12%2016.64l-6.545-4.91v9.273H1.636A1.636%201.636%200%200%201%200%2019.366V5.457c0-2.023%202.309-3.178%203.927-1.964L5.455%204.64L12%209.548l6.545-4.91l1.528-1.145C21.69%202.28%2024%203.434%2024%205.457%22%2F%3E%3C%2Fsvg%3E" },
    { name: "Maps", url: "https://maps.google.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22currentColor%22%20d%3D%22M19.527%204.799c1.212%202.608.937%205.678-.405%208.173c-1.101%202.047-2.744%203.74-4.098%205.614c-.619.858-1.244%201.75-1.669%202.727c-.141.325-.263.658-.383.992c-.121.333-.224.673-.34%201.008c-.109.314-.236.684-.627.687h-.007c-.466-.001-.579-.53-.695-.887c-.284-.874-.581-1.713-1.019-2.525c-.51-.944-1.145-1.817-1.79-2.671zM8.545%207.705l-3.959%204.707c.724%201.54%201.821%202.863%202.871%204.18q.371.465.737.936l4.984-5.925l-.029.01c-1.741.601-3.691-.291-4.392-1.987a3.4%203.4%200%200%201-.209-.716c-.063-.437-.077-.761-.004-1.198zM5.492%203.149l-.003.004c-1.947%202.466-2.281%205.88-1.117%208.77l4.785-5.689l-.058-.05zM14.661.436l-3.838%204.563l.027-.01c1.6-.551%203.403.15%204.22%201.626c.176.319.323.683.377%201.045c.068.446.085.773.012%201.22l-.003.016l3.836-4.561A8.38%208.38%200%200%200%2014.67.439zM9.466%205.868L14.162.285l-.047-.012A8.3%208.3%200%200%200%2011.986%200a8.44%208.44%200%200%200-6.169%202.766l-.016.018z%22%2F%3E%3C%2Fsvg%3E" },
    { name: "Wikipedia", url: "https://www.wikipedia.org/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22currentColor%22%20d%3D%22M12.09%2013.119c-.936%201.932-2.217%204.548-2.853%205.728c-.616%201.074-1.127.931-1.532.029c-1.406-3.321-4.293-9.144-5.651-12.409c-.251-.601-.441-.987-.619-1.139q-.27-.225-1.122-.271q-.314-.034-.313-.159v-.455l.052-.045c.924-.005%205.401%200%205.401%200l.051.045v.434q0%20.177-.225.176l-.564.031c-.485.029-.727.164-.727.436c0%20.135.053.33.166.601c1.082%202.646%204.818%2010.521%204.818%2010.521l.136.046l2.411-4.81l-.482-1.067l-1.658-3.264s-.318-.654-.428-.872c-.728-1.443-.712-1.518-1.447-1.617c-.207-.023-.313-.05-.313-.149v-.468l.06-.045h4.292l.113.037v.451c0%20.105-.076.15-.227.15l-.308.047c-.792.061-.661.381-.136%201.422l1.582%203.252l1.758-3.504c.293-.64.233-.801.111-.947c-.07-.084-.305-.22-.812-.24l-.201-.021a.23.23%200%200%201-.145-.051a.15.15%200%200%201-.067-.129v-.427l.061-.045c1.247-.008%204.043%200%204.043%200l.059.045v.436c0%20.121-.059.178-.193.178c-.646.03-.782.095-1.023.439c-.12.186-.375.589-.646%201.039l-2.301%204.273l-.065.135l2.792%205.712l.17.048l4.396-10.438c.154-.422.129-.722-.064-.895c-.197-.172-.346-.273-.857-.295l-.42-.016a.26.26%200%200%201-.152-.045c-.043-.029-.072-.075-.072-.119v-.436l.059-.045h4.961l.041.045v.437c0%20.119-.074.18-.209.18c-.648.03-1.127.18-1.443.421c-.314.255-.557.616-.736%201.067c0%200-4.043%209.258-5.426%2012.339c-.525%201.007-1.053.917-1.503-.031c-.571-1.171-1.773-3.786-2.646-5.71z%22%2F%3E%3C%2Fsvg%3E" },
    { name: "Reddit", url: "https://www.reddit.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cpath%20fill%3D%22currentColor%22%20d%3D%22M12%200C5.373%200%200%205.373%200%2012c0%203.314%201.343%206.314%203.515%208.485l-2.286%202.286A.72.72%200%200%200%201.738%2024H12c6.627%200%2012-5.373%2012-12S18.627%200%2012%200m4.388%203.199a1.999%201.999%200%201%201-1.947%202.46v.002a2.37%202.37%200%200%200-2.032%202.341v.007c1.776.067%203.4.567%204.686%201.363a2.802%202.802%200%201%201%202.908%204.753c-.088%203.256-3.637%205.876-7.997%205.876c-4.361%200-7.905-2.617-7.998-5.87a2.8%202.8%200%200%201%201.189-5.34c.645%200%201.239.218%201.712.585c1.275-.79%202.881-1.291%204.64-1.365v-.01a3.23%203.23%200%200%201%202.88-3.207a2%202%200%200%201%201.959-1.595m-8.085%208.376c-.784%200-1.459.78-1.506%201.797s.64%201.429%201.426%201.429s1.371-.369%201.418-1.385s-.553-1.841-1.338-1.841m7.406%200c-.786%200-1.385.824-1.338%201.841s.634%201.385%201.418%201.385c.785%200%201.473-.413%201.426-1.429c-.046-1.017-.721-1.797-1.506-1.797m-3.703%204.013c-.974%200-1.907.048-2.77.135a.222.222%200%200%200-.183.305a3.2%203.2%200%200%200%202.953%201.964a3.2%203.2%200%200%200%202.953-1.964a.222.222%200%200%200-.184-.305a28%2028%200%200%200-2.769-.135%22%2F%3E%3C%2Fsvg%3E" },
    { name: "GitHub", url: "https://github.com/", icon: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20color%3D%22%23efece4%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22currentColor%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%3E%3Cpath%20d%3D%22M16%2022.027v-2.87a3.37%203.37%200%200%200-.94-2.61c3.14-.35%206.44-1.54%206.44-7a5.44%205.44%200%200%200-1.5-3.75a5.07%205.07%200%200%200-.09-3.77s-1.18-.35-3.91%201.48a13.4%2013.4%200%200%200-7%200c-2.73-1.83-3.91-1.48-3.91-1.48A5.07%205.07%200%200%200%205%205.797a5.44%205.44%200%200%200-1.5%203.78c0%205.42%203.3%206.61%206.44%207a3.37%203.37%200%200%200-.94%202.58v2.87%22%2F%3E%3Cpath%20d%3D%22M9%2020.027c-3%20.973-5.5%200-7-3%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E" },
  ],
};
