# Filling in the catalogue sheet

Open `shopify-catalogue-import.csv` in Excel or Google Sheets. The first rows
are **filled-in examples** — look at them, then add your own items below.
Delete the example rows before sending it back.

## The one rule that matters

**One row = one thing a customer can buy.**

If a poshak comes in four sizes, that is four rows. If a necklace comes in five
colours, that is five rows.

For the second and later rows of the same item, **fill in only**: Handle, the
Option values, SKU, Grams, Inventory Qty, Price, Compare At Price and the image
columns. Leave Title and Body blank — Shopify knows they belong to the same
item because the **Handle is the same**.

## The columns, in plain words

| Column | What to put |
| --- | --- |
| **Handle** | A short name in lower case with hyphens, no spaces: `rani-pink-velvet-poshak`. Must be identical on every row of the same item, and different for every item |
| **Title** | The name customers see |
| **Body (HTML)** | The description. Two or three sentences. What it is made of, what is included, anything special |
| **Type** | Poshak, Mukut &amp; Pagdi, Shringar Jewellery, Bedding &amp; Jhula, Puja Essentials, Gift Hampers |
| **Tags** | Words to help people filter: colour, fabric, festival. Separate with commas |
| **Option1 Name / Value** | Usually `Size` and `No. 2 (3 inch)` |
| **Option2 Name / Value** | Usually `Colour` and `Rani Pink`. Leave blank if the item has only one colour |
| **Variant SKU** | Your own code for the piece, so you can find it in your stock register |
| **Variant Grams** | Weight **with packing**. This decides the delivery charge, so a rough weight is much better than a blank |
| **Variant Inventory Qty** | How many you have right now |
| **Variant Price** | Selling price in rupees. Numbers only — no ₹ sign, no commas |
| **Variant Compare At Price** | The higher "cut" price, if you want to show a discount. Leave blank for no discount |
| **Image Src** | Leave this for us unless your photos are already online |
| **Variant Image** | The photo for *that colour*, so the picture changes when a customer picks a colour |

## Things that break the import

- A ₹ sign or a comma inside a price
- Two different items sharing a Handle
- The same Handle written slightly differently on two rows
- Sizes written inconsistently (`No. 2`, `no.2`, `Size 2` — pick one and keep to it)

## Sizes

Please confirm the size list you actually use. We have assumed:

| Number | Height |
| --- | --- |
| No. 0 | 2 inch |
| No. 1 | 2.5 inch |
| No. 2 | 3 inch |
| No. 3 | 3.5 inch |
| No. 4 | 4 inch |
| No. 5 | 5 inch |
| No. 6 | 6 inch |
| No. 7 | 7 inch |

If your numbering differs, correct it here — everything on the website follows it.

## Send back

- This sheet, filled in
- The photographs, named so we can match them to the Handle
