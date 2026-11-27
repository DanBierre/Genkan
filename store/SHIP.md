# Shipping Genkan to the Chrome Web Store

Everything for the upload is in this folder, apart from the zip, which is in the project folder.

## Before you start

1. Put the privacy policy (`privacy.md`) on your website, for example at danbierre.dev/genkan/privacy.
2. Replace `REPLACE-WITH-YOUR-SITE` in `privacy.md` and `description.md` with the real address.
3. Run `python tools/pack.py` from the project folder if anything changed since the last build. It makes `genkan-0.1.0.zip`.

## Upload

1. Open the Chrome Web Store Developer Dashboard (chrome.google.com/webstore/devconsole).
2. Sign up as a developer if you haven't yet. Google charges a one-off US$5 fee.
3. Click **New item** and upload `genkan-0.1.0.zip`.

## Store listing tab

1. Paste the detailed description from `description.md`.
2. Set the category to **Workflow & Planning** (or **Fun**).
3. Set the language to **English**.
4. Upload `icons/icon128.png` (in the project folder) as the store icon.
5. Upload the five screenshots in `screens/` (1280×800 each), in their number order.
6. Upload `screens/promo-440x280.png` as the small promo tile.

## Privacy tab

1. Paste the single purpose from `description.md`.
2. Paste each permission reason from `description.md` into its box.
3. Tick **does not collect** for every data type.
4. Tick the three certification boxes.
5. Paste the privacy policy address.

## Distribution tab

1. Pick **Public** (or **Unlisted** to share a link only).
2. Leave all regions on.

## Submit

1. Click **Submit for review**.
2. Wait for the review. It usually takes a few days. Google emails you the result.

The store copy has no "key", so Chrome gives it a new ID. Your own unpacked copy keeps its settings.
