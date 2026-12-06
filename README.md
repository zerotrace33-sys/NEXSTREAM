# NEXSTREAM

NEXSTREAM is an independent ad-mitigation filter and custom scriptlet resource for Twitch (`twitch.tv`), built for Mozilla Firefox with classic uBlock Origin (Manifest V2).

- **Repository:** https://github.com/zerotrace33-sys/NEXSTREAM
- **Filter:** https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/filters/twitch.txt
- **Custom Resource:** https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/resources/nexstream.js

---

## Requirements

- **Mozilla Firefox** (desktop, current release).
- **Classic uBlock Origin (Manifest V2)** with advanced settings enabled.
- Do not run other Twitch-specific ad-blocking extensions or userscripts at the same time.

> **uBlock Origin Lite (Manifest V3) is not supported.**

---

## Installation

1. Open **uBlock Origin** from your Firefox toolbar.
2. Click the **Open the dashboard** (gear) icon.
3. Select the **My filters** tab.
4. Open the public filter file at [filters/twitch.txt](https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/filters/twitch.txt) and copy its active rule into **My filters**:
   ```text
   twitch.tv##+js(nexstream)
   ```
5. Click **Apply changes**.

Then complete the **Custom Resource Configuration** step below so uBlock Origin loads `nexstream.js`.

---

## Custom Resource Configuration

1. Open the **uBlock Origin Dashboard**.
2. Go to the **Settings** tab.
3. Enable **I am an advanced user**.
4. Click the **gears icon** next to **I am an advanced user**.
5. Find the `userResourcesLocation` setting.
6. Replace `unset` with the public Raw URL of `nexstream.js`:
   ```text
   userResourcesLocation https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/resources/nexstream.js
   ```
   *(If `userResourcesLocation` already contains another URL, separate entries with a single space.)*
7. Click **Apply changes**.
8. Open `about:addons` in Firefox, **disable** uBlock Origin briefly, then **re-enable** it (or restart Firefox) so the resource loads immediately.

---

## Important

- **NEXSTREAM does not require a local server.**
- **No Node.js or Python installation is required** for end users.
- **No terminal commands are required.**
- **No manual JavaScript editing is required.**
- **The custom resource is loaded directly from its public HTTPS URL** configured in `userResourcesLocation`.
- **A local development server is not part of the end-user installation.**

---

## Updating

1. Check [filters/twitch.txt](https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/filters/twitch.txt) and update **My filters** in uBlock Origin if the filter rule changed, then click **Apply changes**.
2. In uBlock Origin **Dashboard → Settings → I am an advanced user → gears**, verify `userResourcesLocation` still points to `https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/resources/nexstream.js` (or update it if you pinned a specific commit URL) and click **Apply changes**.
3. Open `about:addons` and toggle uBlock Origin off and back on (or click **Update now** under **Filter lists**) to clear uBlock Origin's cached resource copy, then hard-reload Twitch with `Ctrl + F5`.

---

## Troubleshooting

- **Ads still play or NEXSTREAM does not appear active:**
  Confirm uBlock Origin is enabled on `www.twitch.tv`, `twitch.tv##+js(nexstream)` is saved in **My filters**, and `userResourcesLocation` is set to `https://raw.githubusercontent.com/zerotrace33-sys/NEXSTREAM/main/resources/nexstream.js`. Toggle uBlock Origin off and back on, then hard-reload the tab (`Ctrl + F5`).
- **Stream freezes or stalls during commercial breaks:**
  Disable any other Twitch-specific ad-blocking extensions or custom filters that may conflict with NEXSTREAM, then reload the page.
- **Old behavior persists after updating:**
  In **Settings → I am an advanced user → gears**, re-apply `userResourcesLocation` and restart Firefox so uBlock Origin fetches the latest version instead of serving its cached copy.

---

## Compatibility and Limitations

- **Supported target:** Desktop Mozilla Firefox with classic uBlock Origin (Manifest V2) on `www.twitch.tv`.
- **Unsupported:** uBlock Origin Lite (Manifest V3), Chromium browsers, mobile (`m.twitch.tv`), and userscript managers are unsupported or untested.
- **Platform changes:** Twitch updates its playback and ad-delivery behavior regularly; if all fallback streams carry ads simultaneously or Twitch changes its player behavior, ad mitigation or playback stability may be temporarily degraded until an update is published.

---

## License

This project does not currently have a distribution license defined. All rights remain reserved until a license is formally selected.
