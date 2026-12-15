# Asset Lab on your Windows PC

Asset Lab opens like any other program: double-click its icon, and a window
shows the assets. It keeps itself up to date each time it starts.

## Set it up (once, about ten minutes)

1. **Install Git.** Go to <https://git-scm.com/download/win>, download
   "Git for Windows", run it, and press Next on every screen.
2. **Install Node.** Go to <https://nodejs.org>, download the version marked
   **LTS**, run it, and press Next on every screen.
3. **Download the setup file.** Open
   <https://github.com/mindpretzel1/asset-lab/blob/main/windows/setup.cmd>
   and press the download button above the text (an arrow pointing down,
   "Download raw file").
4. **Run it.** Double-click `setup.cmd` in your Downloads folder.
   If Windows says "Windows protected your PC", press **More info**, then
   **Run anyway**. (The file is plain text; it only runs Git and Node.)
5. **Sign in when asked.** A black window shows the progress. The game's
   files are private, so a browser window opens and asks you to sign in to
   GitHub. Sign in with the account that owns the game.
6. When the black window says **All set**, press a key to close it.
   There is now an **Asset Lab** icon on your desktop and in the Start menu.

Git and Node were installed just before this, so if step 4 says one of
them was not found, close the window and run `setup.cmd` again.

## Use it

Double-click **Asset Lab**. A window opens at once, fetches the latest
version of the lab and the game, builds the page and shows the asset.
Close the window when you are done; nothing keeps running.

- With no internet it opens the version already on your PC.
- **Quality** (Low, Medium, High) is at the top right. It starts at
  Medium, which suits a laptop. High is the game at its best and is
  heavier; Low is the fastest.
- Nothing on your PC ever commits or pushes. Your reviews are plain files
  that you send to Fable.

## What is on your PC

One folder, `C:\Users\<you>\Asset Lab`, with three folders in it:

| Folder | What it is |
| --- | --- |
| `asset-lab` | the lab |
| `ball-turret-test` | the game (the lab only reads it) |
| `asset-lab-data` | yours: `reviews` holds your reviews; `app.log` says what the app did |

To remove Asset Lab, delete that folder and the two icons.

## Try this the first time

Each step says what should happen. If it does not, send Fable what the
last column asks for.

| # | Do this | What should happen | If not, send |
| --- | --- | --- | --- |
| 1 | Run `setup.cmd` | It ends with "All set" | a photo of the black window |
| 2 | Look at the desktop and the Start menu | An "Asset Lab" icon (a pale cube) in both | which one is missing |
| 3 | Double-click the icon | Within a few seconds a window named Asset Lab opens with no address bar, shows "Getting the latest version", then the asset | `app.log` (see above). If it opened as a normal browser tab instead, say so |
| 4 | Drag the model round; roll the mouse wheel | It turns and zooms without stutter | which Quality you were on |
| 5 | Try Quality: Low, Medium, High | The picture changes a little each time; one of them is smooth | which are smooth and which are not |
| 6 | Open the **Compare** tab and press **Render the contact sheet** | After a minute or so a sheet of twelve pictures appears | the text that appeared instead |
| 7 | Close the window, wait 15 seconds, double-click the icon again | It opens again as in step 3 | `app.log` |
| 8 | Turn Wi-Fi off, open it, turn Wi-Fi on again | It opens the version you already had | `app.log` |

`app.log` is in `C:\Users\<you>\Asset Lab\asset-lab-data`. It is a short
text file; drag it into the chat.
