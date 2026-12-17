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

- With no internet it opens the version already on your PC, and says so
  in a line under the top bar.
- **Quality** (Low, Medium, High) is at the top right. It starts at
  Medium: one point of picture to each point of the screen. High draws
  twice as many each way and is the sharpest, and heavier while the
  model is turned; Low draws half as many and is the fastest.
- Nothing on your PC ever commits or pushes. Your reviews are plain files
  that you send to Fable.

## Review an asset

1. Press **Review** (top right). It asks eight questions, one at a time.
   Give each a score from 1 to 5, add a comment if you like, and press
   **Next**. Press **Skip** when a question does not fit the asset.
2. To point at something, press **Add a note on the model**, click the
   spot, and type what is wrong there. A numbered pin stays on the spot.
3. After the last question, press **Approve** or **Reject**.
4. Press **Copy review for Fable**, then paste (Ctrl+V) into a chat with
   Fable. The same text is saved in your `reviews` folder, with the date
   in its name.

You can close the app in the middle of a review; it is still there the
next time. Your verdict does not change the asset on your PC: Fable
records it when you send the review.

## If it says "Asset Lab could not start"

The app fetches the newest game each time, and now and then the game is
a step ahead of the lab. The window then says what failed instead of
showing the asset.

1. Press **Open the last version that worked** to carry on with the
   version you had before. A line under the top bar says which it is.
2. Press **Copy this for Fable** and paste it into a chat with Fable, so
   that the lab can be brought up to date. The same text is in `app.log`.

Your reviews are not touched by any of this.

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
| 5 | Try Quality: Low, Medium, High | Low is plainly soft, High is the sharpest; one of them is smooth | which are smooth and which are not |
| 6 | Open the **Compare** tab and press **Make the contact sheet** | After a minute or so a sheet of twelve pictures appears | the text that appeared instead |
| 7 | Press **Review**, score the first question, press **Add a note on the model**, click the aircraft and type a few words | A numbered pin stays on the spot you clicked and follows it as you turn the model | what happened instead |
| 8 | Go to **Verdict**, press **Approve** or **Reject**, then **Copy review for Fable**, and paste into Notepad | The whole review appears as text, and a line says it was saved in your reviews folder | whether nothing pasted, or the line said the file could not be saved |
| 9 | Press **More**, then **Open the reviews folder** | A folder opens with one `.txt` file named after the asset and today's date | what opened instead, if anything |
| 10 | Close the window, wait 15 seconds, double-click the icon again | It opens again where you left it; **Review** now reads **Continue review**, and your scores are still there | `app.log` |
| 11 | Turn Wi-Fi off, open it, turn Wi-Fi on again | It opens the version you already had, and a line under the top bar says it could not get the latest | `app.log` |

`app.log` is in `C:\Users\<you>\Asset Lab\asset-lab-data`. It is a short
text file; drag it into the chat.
