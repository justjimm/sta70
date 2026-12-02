# STA@70

Website for the 70th birthday of Rev. Samuel Taiwo Adewole, Thursday 3 December 2026.
A static site for GitHub Pages: no server and no paid services.

## Where things live

| What | Where | Who updates it |
|---|---|---|
| Curated goodwill messages | `data/messages.json` | Claude, from WhatsApp batches |
| Life chapters | `data/chapters.json` | Claude, from the family's stories |
| Photos | `assets/photos/` and `data/photos.json` (`era`: `older` or `newer`, optional `chapter`) | Claude |
| New messages, videos, stream links | Google Sheet (tabs `Messages`, `Videos`, `Settings`, `Form responses 1`) | Family, from a phone |
| Visitor messages | Google Form linked to the Sheet | Visitors |
| Sheet ID, Form, stream defaults, RSVP | `config.js` | Claude |

## Google Sheet tabs

Create all five tabs, even if empty. The site reads each tab by its ID (`sheetTabs` in `config.js`, the number after `gid=` in the address bar), so tabs can be renamed freely, but a deleted and recreated tab needs its new ID in `config.js`.

- **Messages**: Name, Relationship, Message, Quote (optional), Title (optional), Hide
- **Videos**: Name, YouTube link, Caption, Hide
- **Settings**: Key, Value. Keys: `thanksgiving youtube`, `reception youtube`, `whatsapp`, `tosin phone`, `opeyemi phone`
- **Form responses 1**: created by the Form. Add a column `Hide` at the end.
- **Photos**: No, Photo, File, Photo ID, Caption, Hide. One row per photo; the Photo column shows a thumbnail with `=IMAGE()`. Rows are matched by Photo ID, so new photos are added as new rows at the bottom.

Type anything in a row's Hide column to take it off the site. Share the Sheet as "Anyone with the link can view".

Live links (account jjinfoforjimmy@gmail.com):
- Sheet "STA@70 site data": https://docs.google.com/spreadsheets/d/1ajJ9iF9PuEgujbQcVlokvC_XqAEiaf9n1Tu8TDzA-68/edit
- Form "STA@70 goodwill messages": https://docs.google.com/forms/d/e/1FAIpQLSegOsY7BlU50ChJufXs0DfxsA0LTprRpH0LxmT_Hm-xZfwWNQ/viewform
- Settings values override `config.js` (WhatsApp line, RSVP numbers, stream links).

## Notes

- Relationship values: Family, Church, Christ's School, Work, Friends (other words are matched sensibly).
- `#reason-12` opens message 12 directly, for sharing on WhatsApp.
- After the domain is bought, add a `CNAME` file and set `og:image` in `index.html` to the full address of `assets/og.jpg`.
- `sta70.com/goodwill-messages` (printed under the programme QR code) and `sta70.com/tributes` open the tributes. Any `/#section` link re-lands on its section once the page content has loaded. `404.html` sends mistyped addresses mentioning tributes or messages to the tributes, and anything else to the home page.
- Cover photo: `portrait` and `portraitSmall` in `config.js`. Photographs placed through the page (cover, The day card, the two family bands, beside the Tributes, Leave a message and His story headings, and behind the footer) are set in `index.html`; tapping any of them opens the photo viewer. All of them are also in `data/photos.json` and the gallery.
- Scanned album photos (`sc-*`, Dec 2026) came from the family's scans, colour-corrected and trimmed; each records its original file name in `file`. Captions for any photo can be typed in the Sheet's `Photos` tab (columns No, Photo, File, Photo ID, Caption, Hide): a caption there replaces the one in `data/photos.json`, a single `-` clears it, and anything in Hide removes the photo. The gallery shows 24 photos at a time.
