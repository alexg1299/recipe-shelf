# Cocina & Kusina

**Family favorites and good finds, on a pastel bookshelf.**

[Visit the site](https://recipes.alexandragarcia.me/)

![A pastel bookshelf under a cafe awning, with one cookbook for each cuisine](docs/shelf.jpg)

## Why I made it

I'm always getting recipes from family and sharing them with everyone. I wanted one place my family and friends could open and cook from.

It's inspired by my Abuela, Esperanza. We couldn't say "Abuela" when we were little, so we called her Wela. Our favorite foods growing up were the ones she made. She has her own spot on the shelf, with her favorite flowers, and every recipe of hers is marked with a rose.

The name is "kitchen" twice: *cocina* in Spanish and *kusina* in Filipino.

## What it does

- **A shelf of cookbooks.** Each cuisine gets its own book with its own cover, and so do courses like desserts and soups. Books appear by themselves as recipes are added.
- **Books that open.** Every book has a table of contents and pages that flip. On a phone, it shows one page at a time.
- **Search.** Look through every recipe at once, or narrow it to family recipes or an appliance like the air fryer or Ninja Creami.
- **Made for cooking.** Ingredient amounts show inside the steps, and a button keeps the screen awake.
- **Add recipes from a phone.** A private form saves recipes and photos, adds up prep and cook times, and updates the site by itself.

| An open book | On a phone |
| --- | --- |
| ![A recipe open across two pages, with photos, ingredients and steps](docs/recipe.jpg) | ![The same recipe on a phone, one page at a time](docs/phone.jpg) |

## Design choices

- **A shelf instead of a feed.** Family recipes feel like something you take down and open, so the site starts with books, not a list of posts.
- **Cute, but easy to read.** The playful lettering is only for titles. Ingredients and steps use a plain, rounded font at a comfortable size.
- **One look for each cuisine.** Colors and patterns come from things like papel picado, parols and gingham, so you can find a book without reading its spine.
- **Easy on everyone.** It works with a keyboard, and the animations turn off for people who ask their device for less motion.

## How it works

It's plain HTML, CSS and JavaScript, with no framework, build step or database. Recipes are stored in one JSON file. The add page saves changes to this repo through the GitHub API, and Cloudflare updates the site. The illustrations are drawn in code as SVGs.

The recipe matching, search and time math have automated tests (`npm test`).

I made this with [Claude](https://claude.ai) as my coding partner. The idea, the design direction and the decisions along the way are mine, and Claude wrote most of the code.

Want to run it or make your own? See [SETUP.md](SETUP.md).
