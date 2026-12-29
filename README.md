# Capuchin email signature builder

A browser-based signature editor by [Good Done Daily](https://gooddonedaily.com) for the Midwest Capuchins. Create a consistent email signature using editable text, linked contact information and the province logo.

[Open the live builder](https://gooddonedaily.github.io/capuchin-signature-builder/) · [Download releases](https://github.com/gooddonedaily/capuchin-signature-builder/releases) · [Download source ZIP](https://github.com/gooddonedaily/capuchin-signature-builder/archive/refs/heads/main.zip)

![Midwest Capuchins logo](docs/logo.png)

## Make a signature

1. Select **New person** to clear the fictional staff example. Choose an organization preset, then enter your details. Blank fields disappear.
2. Check the preview. **Phone preview** and **Dark preview** are approximations. They do not alter the exported layout.
3. Choose your email app under **Gmail & Outlook setup**. Follow the instructions, paste into your signature editor and save. Send yourself a test message to check the links and logo.

Staff input stays in the browser. **Remember my details** stores the current profile in that browser on this device. Leave it off on shared computers. A copied signature includes public image and contact URLs. Mail software may block remote images, restyle links or remove formatting. Use the text-only format when needed.

## Run or adapt it

Open `docs/index.html` in a browser, or run `python3 -m http.server 8000 --directory docs` and visit [localhost](http://localhost:8000/). The static app has no install step, tracking scripts or account credentials. Clipboard support works best on localhost or HTTPS.

The page, CSS and signature generator are in **docs/index.html**. Edit the sample, presets, labels and colors there. The runtime image is **docs/logo.png**. An HTTPS deployment automatically uses the logo alongside the page, so a fork can serve its own artwork. Local copies display the included image and use the existing public artwork URL when copied. Replace that fallback before repurposing the builder.

## Copy or take ownership

- **Fork** this repository for an independent copy with history. Enable Pages under **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/docs**. Enable Actions if you want automated ZIP releases.
- For an independent repository without fork history, extract the source ZIP, including the hidden `.github` directory, and commit its contents to a new repository.
- For a formal handoff, follow [HANDOFF.md](HANDOFF.md). Update the three links above for the new owner.

## Publish a change

Run `node tests/signature.cjs` with Node 22 or newer. After approval, commit and run `python3 scripts/package.py` with Python 3.10 or newer to package that commit locally. On GitHub, pull requests run checks. Each push to main runs the checks again and publishes a release for the pushed revision when they pass. A multi-commit push packages its final commit. The site ZIP contains deployable files, and the source ZIP also contains tests, source artwork and automation. Verify the two files with `shasum -a 256 -c SHA256SUMS` in the download directory.

Pages serves main independently of release checks. Review and test changes before merging. Never commit employee records. See [AGENTS.md](AGENTS.md) for the chat review process.

## License

The code is available under the [MIT license](LICENSE). See [NOTICE.md](NOTICE.md) for brand and artwork exclusions.
