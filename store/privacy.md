# Genkan privacy policy

Last updated: 23 December 2026

Genkan is a new tab page for Chrome. It doesn't have accounts, ads or analytics, and I don't collect anything about you. There's no Genkan server, so nothing gets sent to me.

## Where your things are kept

Your settings, the bookmarks you add, the pictures and videos you upload and the fonts you add are all saved in your browser (in localStorage and IndexedDB).

Your settings and bookmarks also go to Chrome's own sync storage, so they follow you to other computers where you're signed in to Chrome. Google carries them, through your Google account, the same way Chrome syncs your own bookmarks. If Chrome sync is off, they stay on this computer. The pictures and videos you upload and your own tab icon never leave this computer.

When you click **Save file**, Genkan saves a backup file to your downloads folder. It only does this when you ask it to, or just before a reset or a load, so you've got a copy.

## What goes to other services

Some features ask other websites for things. These requests come straight from your browser, the same way they would if you visited those sites yourself:

| Feature | Who gets the request | What they see |
|---|---|---|
| Search suggestions as you type. You can turn these off, and they start off if you pick a search engine other than Google | Google (suggestqueries.google.com) | The text you type in the search box |
| Searching | The search engine you picked (Google by default) | Your search |
| Opening a bookmark to edit it in the menu | DuckDuckGo's icon service, and the bookmarked site itself | The address of the bookmarked site |
| Opening a bookmark to edit it (to find matching icons) | Iconify (api.iconify.design) | The site's short name, like "youtube" |
| Pasting a picture link as an icon | The site the link points to | The link |
| Icon search in the menu | Iconify (api.iconify.design) | The word you search for |
| Adding a bookmark yourself, or changing its link (to find the site's logo) | Iconify (api.iconify.design) | The site's short name, like "youtube" |
| Fonts. The starting font is inside Genkan, so a plain new tab asks for nothing. Google is asked when you pick another Google Font (then on every new tab), when there are letters the starting font doesn't have, like Japanese, and when the welcome or the Text section shows you the whole list | Google Fonts (fonts.googleapis.com and fonts.gstatic.com) | The name of the font being loaded |

Each of these sees your IP address, like any website does. Their own privacy policies cover what they do with it.

Bookmark icons on the page come from Chrome's own saved site icons, on your computer, so showing them sends nothing anywhere. Suggestions are only fetched while you type in the search box. To keep Google Fonts out of your new tabs, stay on the starting font, or put a font file in the fonts folder.

## Permissions

Genkan replaces your new tab page. It asks for access to suggestqueries.google.com so it can show search suggestions, for Chrome's saved site icons (the "favicon" permission) so your bookmarks show their own icons, and for Chrome's sync storage (the "storage" permission) so your settings follow you to your other computers. It doesn't read your tabs or the pages you visit.

If you click **Import top sites**, Genkan asks Chrome for one more permission ("topSites") to read the list of sites you visit most. It reads that list once, right then, and adds up to 8 of them as bookmarks. You can remove any you don't want. Genkan doesn't send that list to anyone. The sites it adds are bookmarks like any other, so Chrome sync carries them, and the table above covers what happens if you open one to edit it. Genkan doesn't read your full browsing history.

Genkan's use of information from Chrome follows the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.

## Changes and contact

If this policy changes, the new version will appear here with a new date. Questions? Get in touch through [my website](https://danbierre.dev).
