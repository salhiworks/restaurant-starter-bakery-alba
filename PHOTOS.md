# Pictures in this starter

Every picture of food, the kitchen and the room in this starter is an **AI
illustration**. They were generated for the fictional Alba Bakehouse on the
Profit Studio owner's Higgsfield account (GPT Image 2.6) in December 2026; the
nine bakes on the shelf were then cut out of their backgrounds there too
(Higgsfield's background remover). None of them is a photograph of a real
bakery's bread. While the site runs as a demo or a preview, its footer says
so. A live site says so in one quiet footer line ("Illustrative food pictures
made with AI.") for as long as it still shows one of them; the line goes away
by itself once you have replaced them all.

**Replace them with photographs of your own bread and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section (`CUSTOMIZE.md` says how a cut-out for the shelf is made). In the
  demo, the menu pictures are files in `public/photos/`, attached to the
  items by `src/demo/photos.json`.
- **The top photograph, the dough, the oven and the room:** replace them in
  the dashboard's Website Editor.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.jpg` | Loaves, an olive fougasse and morning buns on a stone shelf in the first low sun | Home page, beside the headline (Website Editor: "The photograph", at the top of the home page) |
| `share.jpg` | The same shelf, cropped wide | Link previews (`index.html`) |
| `morning-bun.png`, `croissant.png`, `zaatar-twist.png`, `cardamom-knot.png`, `fougasse.png`, `country-loaf.png`, `fig-loaf.png`, `olive-oil-cake.png`, `spinach-pie.png` | Each bake alone, cut out (transparent PNG) | The shelf: Today's bakes, and each bake's sheet |
| `shakshuka.jpg`, `labneh-toast.jpg` | Two breakfast plates | The menu card: Breakfast |
| `dough.jpg` | Dough rounds on a floured bench under one lamp, before dawn | Home page and Our bakers' day (Website Editor: "Before dawn") |
| `oven.jpg` | Country loaves on a peel in front of the open stone oven | Our bakers' day (Website Editor: "The oven") |
| `room.jpg` | The empty room in the morning: white plaster, terracotta tiles, an open arched door | Home page and the visit page (Website Editor: "The room") |

The full record for each picture is in `photos.provenance.json`: model,
prompt (or the picture it was cut from), job id, date and the original's
checksum. The bakes were all made the same way, so the shelf reads as one
set: each one alone, seen from the side at eye level with a slight downward
angle, in warm low morning sun from the left, on a plain pale background
that was then removed; the site draws its shadow from the cut-out. Keep that
when you replace them: one bake per picture, the same angle and light, the
base near the bottom of a square frame.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds each original's
  signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: Marcellus and Instrument Sans, both under the SIL Open Font
License, self-hosted through Fontsource.
