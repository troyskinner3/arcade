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
6. In Xcode: click Noodle at the top of the left sidebar, then the General tab, and raise **Build** by 1. Then Product → Archive, and
   when it finishes, Distribute App → TestFlight & App Store → Upload.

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
