# How to add a project

You only need to edit `resources.js` and add pictures to `assets/images/`.

## 1. Add pictures
1. Create a folder in `assets/images/`, for example `assets/images/mygame/`.
2. Put your pictures in it: `cover.jpg`, `shot1.jpg`, `shot2.jpg`.

Use names without spaces. Capital letters and the extension (`.jpg`, `.png`) must match exactly.

## 2. Add the project
Open `resources.js` in a text editor (Notepad, VS Code). Find `projects: [` and paste this right below it:

```js
    { id: "mygame", category: "game",
      tag: "UNITY",
      type: "GAME DEVELOPMENT",
      title: "My New Game",
      description: "Short text shown on the card.",
      details: "Longer text shown in the pop-up.",
      image: "assets/images/mygame/cover.jpg",
      gallery: ["assets/images/mygame/shot1.jpg", "assets/images/mygame/shot2.jpg"],
      link: "",
      model: "" },
```

| Field | What to write |
|---|---|
| `id` | A unique short name |
| `category` | `game`, `2d`, `3d` or `shader` |
| `title`, `description` | Required text |
| `details`, `tag`, `type` | Optional text |
| `image`, `gallery` | Picture paths, or `""` and `[]` |
| `link` | Demo, video or store address |
| `model` | A `.glb` file (needs a local server or web host) |

## Line breaks and links
In `description` and `details`, use backticks (the key above Tab) instead of quotes, then press Enter for a new line:

```js
      details: `First line.
Second line.

[Play the demo](https://example.com)
Or paste an address: https://example.com`,
```

Links must start with `https://`, `http://` or `mailto:`. Don't type a backtick inside the text.

## 3. Check it
Save the file, then refresh `index.html` in your browser.

## Edit or remove
Change the text inside a project's `{ }`. To remove a project, delete its whole `{ ... },` block.

## New category
Add it to `categories`, for example `audio: "AUDIO"`, then use `category: "audio"` in a project.

## If projects disappear
Check `resources.js` for a missing comma or quote. Inside `"..."` text, write a double quote as `\"`.

## If the page is white with only text
Extract the zip first, and keep `index.html`, `resources.js`, `js/` and `assets/` together.
