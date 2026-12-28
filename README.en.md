[中文](README.md) ｜ [日本語](README.ja.md) ｜ **English**

# Yuki Recap

Turns GPX files (recorded routes) from the Japanese ski app yukiyama into a set of season recap cards, sized for Instagram stories.

![Sample season recap cards](docs/cards-en.png)

The other style: **pixel art**. Switch below the picture; it works for images and for the video.

![Sample season recap cards](docs/pixel-en.png)

The picture uses made-up data. Everything is worked out on your own phone or computer, and your records are never uploaded.

## Which one should I use?

- Android phone: the [Android app](#way-1-android-app). One tap while you export from yukiyama adds the day.
- iPhone or computer: the [website](#way-2-website). There is nothing to install.

Words in **bold** below are buttons or headings you will see in Yuki Recap itself.

## Way 1: Android app

<img src="docs/howto-app-en.gif" width="300" alt="How-to animation: install the app, export GPX from yukiyama, tap Yuki Recap, save all the cards">

[Watch it larger (mp4)](docs/howto-app-en.mp4). The video is a short version, and the full steps are below. Its yukiyama screens are sketches, so go by what you see on your own phone.

### Install the app (once only)

You need Android 10 or later.

1. On your Android phone, open this page and tap [Download the APK](dist/yuki-recap.apk?raw=true). An APK is the install file for an Android app. If the browser warns that the file might be harmful, choose to download it anyway.
2. When it finishes, tap `yuki-recap.apk` in the notification. If the notification has gone, look under Downloads in your Files app.
3. The first time, you will see "For your security, your phone currently isn't allowed to install unknown apps from this source". Tap "Settings", turn on "Allow from this source", then go back.
4. At "Do you want to install this app?", tap "Install". Some phones also ask for your fingerprint or screen lock.
5. If a Google Play Protect screen says it hasn't seen this app before, or doesn't recognise its developer, tap "Scan app" and carry on installing when the scan is done. If there is no such button, tap "More details" and choose the option that carries on.

You get these messages because the app comes straight from this page and not from the Google Play Store. The wording differs a little from phone to phone. If you would rather not install it, the [website](#way-2-website) works on Android too.

Samsung phone still refusing? Go to "Settings" > "Security and privacy" > "Auto Blocker" and turn it off, install the app, then turn it back on.

### Add your ski days

6. Open yukiyama (Ver. 11.1 or later). Tap 「マイページ」 (My page), then 「滑走・投稿履歴」 (ski and post history), then 「滑走履歴」 (ski history), and open the day you want.
7. Find GPX export on that day's page and tap it. We have not confirmed exactly where the button is. If you can't see it, look for the letters GPX in the page's menu and share buttons.
8. Your phone shows a list of apps. Tap Yuki Recap and the day is added. If it asks "Always" or "Just once", choose "Just once".
9. Tap **Back to yukiyama** to go straight back to where you were, and export the next day. You can also set it to go back by itself after each day.
10. Do this once for every ski day. Adding the same day twice is fine: it gets skipped.

Is Yuki Recap missing from the list? Choose a file manager app and save the GPX first. Then open Yuki Recap, tap **Choose GPX files** and pick it. The result is the same.

To save even more taps, use **Set an auto-import folder** to choose a folder. Any GPX you save there is added the next time you open the app. (Newer versions of Android won't let you choose Downloads itself, so make a folder inside it and choose that.)

### Save the cards

11. Scroll down to **Your recap cards**. You can add a name, pick which cards to include, or leave everything as it is. **Ski** / **Snowboard** under the picture switches the gear and the rider, **Standard** / **Pixel art** the style.
12. Tap **Save all and share**. All the cards go into the YukiRecap album in your gallery, and the share sheet opens.
13. For a story, you can also open Instagram and pick the cards from that album.

## Way 2: Website

<img src="docs/howto-web-en.gif" width="300" alt="How-to animation: export GPX from yukiyama, choose the files on the website, save the cards">

[Watch it larger (mp4)](docs/howto-web-en.mp4)

1. In yukiyama, open a ski day and export it as GPX. [Steps 6 and 7 above](#add-your-ski-days) show where to look.
2. Save the GPX on your phone. Android asks which app to open it with: choose a file manager app and save it there. Export one file for each day you want.
3. Open <https://mrsanderz.github.io/yuki-recap/> and tap **Choose GPX files**.
4. Select the files you saved. You can select many at once, and a ZIP with GPX files inside works too.
5. Your cards are made for you. Scroll down to add a name, pick which cards to include. **Ski** / **Snowboard** under the picture switches the gear and the rider, **Standard** / **Pixel art** the style.
6. Tap **Save this card** for the one on screen, or save the whole set: the button says **Save all images** on a phone and **Save all as ZIP** on a computer (unpack the ZIP to see the pictures). You can also **Save as video**. Keep the page open while it records.

### On an iPhone

- First open the website in Safari, tap the share button, choose "Add to Home Screen", and from then on open it from that icon. Safari may delete a website's records if you don't open it for about a week. The icon and Safari keep separate records, so add the icon first and your files second.
- When you export from yukiyama, choose "Save to Files". Back on the website, tap **Choose GPX files** and pick the file there.
- **Save this card** opens the share sheet. Choose "Save Image" and the card goes to Photos.
- If you don't want the icon, press **Back up** to keep a copy as a file.
- After you have opened it from the icon once with a connection, it also works offline.

### On a computer

- Drag the GPX files onto the page. You can drop many at once.
- If the files are still on your phone, move them over first with cloud storage, AirDrop or a cable.

## What you get

The buttons above the picture switch the period, and each shows its number of ski days. There are three kinds:

- Season: 1 July to 30 June. The 25/26 season is July 2025 to June 2026.
- Year in review: 1 January to 31 December. It has two cards of its own: a bar for each month and the top 5 days. In December and January, that year's recap comes first.
- All time: every day you have added.

You can look at a season that is still going at any time. It is then compared with last season up to the same date only. When you are done for the winter, tick **My season is over**: the cards are marked FINAL and compared with the whole of last season.

The cards are a cover, a map of Japan, a rack with one ski or board per day, distance, a ski calendar, the ski areas you visited, your tracks, vertical, your biggest day, top speed, a comparison with last season, what time you ski, your rider type and a season pass to finish. Cards without enough data are left out. With only one season of records, for example, there is no comparison card.

## Questions

### Do I really have to export one day at a time?

Yes. We have not found a way to export everything from yukiyama at once, so each day has to be opened and exported. When you add them, you can select many files together. Days you have added stay, so after that you only add new ones.

### Is my data uploaded?

No. Your files are read and worked out on your own phone or computer. There is no account, and no server receives your records.

- The Android app does not even have network permission, so it cannot send anything out. It works offline.
- The website uses the internet only to load the page itself and fonts from Google Fonts.

### Why do the numbers differ from yukiyama?

Both are estimates from GPS, worked out in different ways. yukiyama's GPX has a point only about every 6 seconds, so the turns between two points become a straight line. Top speed here is also an average over a few seconds, not a single instant.

### I tapped the GPX, but no list of apps appeared

You may have picked "Always" for another app before. On your phone, go to Settings → Apps, choose the app that keeps opening, and clear its defaults under "Open by default". The phone will ask again next time.

### Does driving or taking the gondola down count?

It tries not to. The app guesses which parts were not skiing from stops, places, speed and slope, but it has only GPS to go by and can be wrong. Stopping the recording in yukiyama when you finish skiing gives the best result.

### The ski area name is wrong. What can I do?

Scroll down to **Ski days** and type over the name. Other days at the same ski area change too. If you only see two coordinate numbers, the place was not recognised, so type the name in yourself.

### Which season does summer skiing count in, at Gassan (月山) for example?

Seasons change over on 1 July. For any day from May to September you can choose the season yourself under **Ski days**. The year in review always goes by the date.

### How do I move to a new phone, or from the app to the website?

Press **Back up** and you get one file. Send it to the other phone or computer, press **Restore** there and choose it. Files from the app and the website work in both.

### Can I use GPX from other apps?

Yes, as long as it contains times. Counting runs and vertical also needs elevation. Please add ski days only, because hiking and other routes can be counted as skiing.

### Which Android phones work?

Android 10 or later. You can see your version under "Settings" > "About phone". On an older phone, use the website.

### Will I lose my records if I update or uninstall?

Uninstalling the app deletes the records inside it, so press **Back up** first. Cards already saved to your gallery stay.

The app does not update itself. To update, download the APK again and install it over the old one. Your records are kept. On a Samsung phone, turn Auto Blocker off again for this.

## For developers

Plain static files: no backend and no build step. The Android app is the same page in a WebView, plus receiving files, the auto-import folder and saving to the gallery.

- `index.html`, `app.js`: the page, import and export. Interface text is in `UI`
- `engine.js`: reads GPX, tells runs from lifts, works out the statistics, reads and writes ZIP
- `art.js`: the 3D snow scenes, gear and riders on the cards, made by `tools/art`
- `terrain.js`: real terrain around 510 ski areas in Japan, for the tracks card, made by `tools/art/terrain.py`
- `pixel.js`, `pixel-tc.js`, `pixel-jp.js`: the pixel art style and its font, made by `tools/pixel`
- `cards.js`: draws the 1080×1920 cards. Card text is in `TX`
- `resorts.js`, `japan.js`: ski area names and extents, prefecture outlines
- `android/`: app source, `dist/`: the built APK
- `test/`: tests, `tools/`: makes the how-to videos and the app's fonts

Tests (all but the first and last need Playwright; the last needs the Android SDK and JDK 21, and downloads about 700 MB the first time):

```sh
node test/engine.test.mjs
node test/ui.test.cjs
node test/native.test.cjs
CHECK=1 node test/cards.shots.cjs
SDK=/path/to/android-sdk android/test/run.sh
```

Build the APK (needs the Android SDK and JDK 11 or later):

```sh
SDK=/path/to/android-sdk android/build.sh
```

The result is `dist/yuki-recap.apk`. The first build creates the signing key `android/release.jks`, which is not in git. Keep it safe: with a different key, people who already have the app must uninstall it before they can update.

To host it on GitHub Pages, go to Settings → Pages in the repository, set Source to "Deploy from a branch", choose `main` and `/ (root)`, and press Save. The address will be <https://mrsanderz.github.io/yuki-recap/>.

## Data sources and licences

The code is under the [MIT licence](LICENSE): use, change and share it freely as long as the copyright notice stays. The data, photos and fonts below are not covered by it and keep their own licences.

- Ski area names and extents are derived from OpenStreetMap, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Overture Maps](https://overturemaps.org/), under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). `resorts.js` itself is therefore available under the ODbL.
- Prefecture outlines are from [Natural Earth](https://www.naturalearthdata.com/), in the public domain.
- The fonts Anton and Noto Sans are from [Google Fonts](https://fonts.google.com/), under the SIL Open Font License.

This is an independent project. It is not affiliated with yukiyama, YAMAP or the companies behind them.

The riders on the cards are reworked from CC BY 2.0 photos. Photographers and elevation data sources are listed in [CREDITS.md](CREDITS.md).
