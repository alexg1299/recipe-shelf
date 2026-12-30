# Cocina & Kusina

A pastel bookshelf of recipes. Pick a book, watch it open, and flip through the pages. Or search every recipe at once.

Plain HTML, CSS and JavaScript: no build step, no packages, no database. Recipes live in `data/recipes.json` and photos in `photos/`. The add page saves by committing to this repo, and your host redeploys.

## 1. Put it on GitHub

This folder is already a git repo. The easiest way is [GitHub Desktop](https://desktop.github.com): **File, Add local repository**, pick this folder, then **Publish repository**. Name it `recipe-shelf`. It can stay private.

With the GitHub CLI instead:

```sh
gh repo create recipe-shelf --private --source . --push
```

## 2. Put it online with Cloudflare Pages

1. In the Cloudflare dashboard, open **Workers & Pages** and choose **Create application**.
2. At the bottom of that page, follow the link to **Pages**, then **Import an existing Git repository**. (The main option there makes a Worker, which needs extra setup.)
3. Pick the `recipe-shelf` repo and choose **Begin setup**.
4. Production branch: `main`. Framework preset: None. Build command: `exit 0`. Build output directory: `/`.
5. Deploy, and check the `.pages.dev` address it gives you.
6. In the project, open **Custom domains**, choose **Set up a custom domain**, enter `recipes.alexandragarcia.me` and confirm. Cloudflare adds the DNS record. Don't add it yourself first, or the address can show a 522 error.

None of this touches your portfolio site. If you choose another address, change it in the `og:image` line of `index.html` too. Any other static host works as well: no build command, and the repo root as the output folder.

## 3. Add recipes

Open `/add.html` (there is a link at the bottom of the shelf) and follow the steps to connect. You need a [fine-grained GitHub key](https://github.com/settings/personal-access-tokens/new) limited to this repo, with **Contents: Read and write**. Do it once per phone or computer.

- The key stays in that browser. Anyone can open the add page, but nobody can save without a key.
- Keys expire. When yours does, make a new one and connect again.
- Each recipe holds up to 4 photos, with captions. The one you mark as the thumbnail goes on top of the stack and is used in contents, searches and the picture frames on the shelf.
- Photos are shrunk before uploading, and their location data is left out.
- Changes appear once your host finishes deploying, usually a minute or two.

Delete the sample recipes from the same page when you are ready.

Fill in prep, cook or waiting time (like chilling or marinating) and the total adds itself up. If you only know the total, fill in just that.

## How the books work

Each recipe has a **cuisine** and a **course**. Books are just views of those labels, so leche flan is in both Filipino and Desserts.

- **Cuisine books** appear when a recipe uses that cuisine. Seventeen have their own design: Mexican, Filipino, American, Italian, French, Spanish, Greek, Mediterranean, Indian, Chinese, Japanese, Korean, Thai, Vietnamese, Caribbean, Hawaiian and Southern. Any other name you type gets a color and pattern that never change.
- **Category books** appear when a recipe uses that course: Breakfast, Appetizers, Snacks, Soups, Salads, Breads, Desserts, Drinks and Sauces. Mains and sides stay in their cuisine books.

A recipe can also be tagged with what it **works in**: Air fryer, Ninja Creami, Crockpot or Rice cooker. Once a recipe uses a tag, that appliance appears on the little top shelf and in the **Works in** menu. To add another appliance, add a line to `TOOLS` in `js/lib.js`, plus an icon in `TOOL_ICONS` and a drawing in `GADGETS` in `js/art.js`.

To rename the site, or to choose a book's look yourself, edit `data/site.json`. Books listed there always show, even when empty, and their look wins over the built-in one:

- `color`: `mint`, `ube`, `sky`, `butter`, `peach`, `rose`, `coral`, `aqua`, `sage`, `orchid`, `marigold`, `periwinkle`, `hibiscus`, `turquoise`, `lilac`, `aegean`, `saffron`, `tricolor`, `sakura`, `lantern`, `trattoria`, `taegeuk`
- `pattern`: `papel`, `parol`, `gingham`, `icing`, `dots`, `stripes`, `tiles`, `waves`, `lemons`, `blossoms`, `lanterns`, `lotus`, `marigolds`, `olives`, `pineapples`, `hearts`, `eggs`, `bowls`, `leaves`, `wheat`, `citrus`, `chilis`, `taegeuk`, `hibiscus`, `palms`, `elephants`, `hats`, `snacks`, `french`, `italian`, `japanese`, `greek`, `indian`, `chinese`
- A book needs either `"cuisine": "Italian"` or `"course": "Soup"`

The built-in designs are listed at the top of `js/lib.js`.

The main page colors are at the top of `css/style.css`.

## Cooking settings

Every recipe has both, and each phone or tablet remembers its own choice.

- **Keep screen on** is the little phone beside Serves and Time. It stops the screen from sleeping while a book is open. It needs the live `https` site and iOS or iPadOS 16.4 or newer (18.4 or newer if the site is opened from a Home Screen icon). Low Power Mode can block it.
- **Show amounts** puts each ingredient's amount beside its first mention in the steps, worked out from the ingredient list. If a name could mean two ingredients ("sugar" when there is brown and white), it shows nothing. Name it fully in the step, or type the amount yourself, to fix that.

## Who can see it

Anyone with the link. A `noindex` tag asks search engines not to list it; remove that line from `index.html` to be listed. Keeping the repo private doesn't hide the site, but it does keep old and deleted recipes and photos out of view, because git keeps history.

## Run it on your computer

```sh
npm start   # http://localhost:4173 (uses Python 3)
npm test    # needs Node 20 or newer
```

## Grandma's page

Her photo on the shelf opens `#remembering`. Fill in the `memorial` part of `data/site.json`:

- `call`: what you called her, like Grandma, Lola or Abuela. It shows in "From Grandma, with love".
- `name`, `years`: shown on her page. Leave them empty to hide them. The site is public, so years are safer than full dates.
- `photo`: put the picture in `photos/`, then write its path, like `photos/grandma.jpg`. Until then the frame shows her roses and hibiscus.
- `words`: a few lines about her. Use `\n` for a new line. **Replace the placeholder before you share the site.**

When you add a recipe, tick "One of Grandma's recipes" and it gets a rose and joins her page. On each photo you can tick "Her handwriting" to show it there too. To take the page away, delete the `memorial` part.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `js/app.js` | Shelf, search and the flipping book |
| `add.html`, `js/add.js`, `js/github.js` | Add, edit and delete recipes |
| `js/art.js`, `js/world.js` | All the drawings and book patterns |
| `js/amounts.js` | Matches ingredients to the steps |
| `js/awake.js` | Keeps the screen on |
| `js/lib.js` | Sorting, searching and cleaning up text |
| `data/`, `photos/` | Your recipes and pictures |

Fonts: Cherry Bomb One, Zen Maru Gothic and Gaegu (photo captions), all under the SIL Open Font License (see `fonts/`).
