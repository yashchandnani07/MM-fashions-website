# MM Fashions

Catalogue site with an admin page for categories and products.

## Admin

Open `/upload` and sign in. Changes show on the site within a few seconds.
The password is the `ADMIN_PASSWORD` environment variable in Vercel. Never commit it.
Photos and the catalogue are stored in a private Vercel Blob store.

The homepage hero and "looks" photos are part of the code (`images/`, `lib/render.js`) and are not edited from the admin page.

## Local development

    npm install
    echo 'ADMIN_PASSWORD=choose-one' > .env.local
    npm run dev

Without Blob credentials, changes are saved in `.data/`. `data/seed.json` is the starting catalogue.
