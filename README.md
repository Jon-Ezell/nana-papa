# Nana and Papa

A deck of question cards for a phone. It's a plain static site, so there is nothing to build.

## Put it online

1. Put these files at the top level of a GitHub repo.
2. In Vercel, choose **Add New > Project** and import the repo.
3. Leave the settings as they are (Framework Preset: **Other**) and press **Deploy**.

Vercel redeploys whenever the repo changes.

## Change the questions

Edit `questions.js`. Each line is one card:

```js
["nana", "Who were your people in New Orleans?"],
```

The first part is who it's for: `"nana"`, `"papa"` or `"both"`. After a change, open the page twice to see it, because the first visit shows the copy stored on your phone.

## Good to know

- Saved questions stay in the browser on that one phone.
- The page asks search engines not to list it, but anyone with the link can open it.
