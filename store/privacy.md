# Genkan privacy policy

Last updated: 29 November 2026

Genkan is a new tab page for Chrome. It doesn't have accounts, ads or analytics, and I don't collect anything about you. There's no Genkan server, so nothing gets sent to me.

## What stays on your computer

Your settings, the bookmarks you add, the pictures you upload and the fonts you add are all saved in your browser (in localStorage and IndexedDB). They never leave your computer.

When you click **Save to a file**, Genkan saves a backup file to your downloads folder. It only does this when you ask it to, or just before a reset or a load, so you've got a copy.

## What goes to other services

Some features ask other websites for things. These requests come straight from your browser, the same way they would if you visited those sites yourself:

| Feature | Who gets the request | What they see |
|---|---|---|
| Search suggestions as you type | Google (suggestqueries.google.com) | The text you type in the search box |
| Searching | The search engine you picked (Google by default) | Your search |
| Picking a bookmark icon in the menu | Google's favicon service, DuckDuckGo's icon service, and the bookmarked site itself | The address of the bookmarked site |
| Icon search in the menu | Iconify (api.iconify.design) | The word you search for |
| Google fonts (when one is picked, on every new tab) | Google Fonts (fonts.googleapis.com and fonts.gstatic.com) | The name of the font being loaded |

Each of these sees your IP address, like any website does. Their own privacy policies cover what they do with it.

Bookmark icons on the page come from Chrome's own saved site icons, on your computer, so showing them sends nothing anywhere. Suggestions are only fetched while you type in the search box. To stop Google Fonts requests, use only fonts that are installed on your computer or saved in the fonts folder.

## Permissions

Genkan replaces your new tab page. It asks for access to suggestqueries.google.com so it can show search suggestions, and for Chrome's saved site icons (the "favicon" permission) so your bookmarks show their own icons. It doesn't read your tabs or the pages you visit.

If you click **Import top sites**, Genkan asks Chrome for one more permission ("topSites") to read the list of sites you visit most. It reads that list once, right then, and adds up to 8 of them as bookmarks. You can remove any you don't want. The list stays on your computer and is never sent anywhere. Genkan doesn't read your full browsing history.

Genkan's use of information from Chrome follows the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.

## Changes and contact

If this policy changes, the new version will appear here with a new date. Questions? Get in touch through [my website](https://danbierre.dev).
