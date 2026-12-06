# Making a TestFlight build (owner's steps)

Copy and paste each line into Terminal on the Mac, one at a time, pressing Return after each.

1. Go to the project folder:
   ```
   cd ~/arcade
   ```
2. Switch to the main version (if it says you have local changes, stop and tell Claude what it printed):
   ```
   git checkout main
   ```
3. Get the latest changes:
   ```
   git pull
   ```
4. Copy the web app into the iPhone app (it should end with "check ok"):
   ```
   ./noodle-ios/sync-web.sh
   ```
5. Open the project in Xcode:
   ```
   open noodle-ios/NoodleWeb/Noodle.xcodeproj
   ```
6. If the last build failed (red errors): in Xcode's menu bar at the top of the screen, click **Product**, then **Clean Build Folder…**.
   A box asks "Are you sure you want to clean the build folder for "Noodle"?". Click the blue **Clean** button. This only deletes
   Xcode's leftover build files, never your code or settings. It takes a few seconds.
7. Raise the build number: in the left sidebar, click the blue **Noodle** icon at the very top. In the middle area, under **TARGETS**,
   click **Noodle**. Click the **General** tab at the top. Under **Identity**, find **Build** and change the number to one higher
   (e.g. 14 → 15). Press Return.
8. At the top of the window, check the device menu (next to "Noodle") says **Any iOS Device (arm64)**. If not, click it and pick that.
9. Menu bar: **Product** → **Archive**. Wait (a few minutes). If it fails, a red ✕ count appears at the top: take a screenshot of the
   left sidebar's errors and send it to Claude. If it works, the **Organizer** window opens with the new archive selected.
10. In the Organizer, click the blue **Distribute App** button on the right. Choose **TestFlight & App Store**, then click
   **Distribute** (or Next through the screens, keeping the defaults). Wait for "Uploaded". Close the Organizer.
11. About 10–30 minutes later the build shows in the TestFlight app on the iPhone; tap **Update** or **Install** there.

## If a pull says "Your local changes ... would be overwritten"
Xcode changed the project file on the Mac (a build number or a setting). Save it on a branch so nothing is lost, then tell Claude:
```
git checkout -b xcode-setup-2
```
```
git add -A noodle-ios/NoodleWeb
```
```
git commit -m "Xcode settings from the owner's Mac"
```
```
git push -u origin xcode-setup-2
```
Claude merges it, then you run steps 1 to 4 again.

## One-time setup (done 28 Nov)
GitHub sign-in for pushing: `brew install gh`, then `gh auth login` (GitHub.com, HTTPS, Yes, Login with a web browser).
