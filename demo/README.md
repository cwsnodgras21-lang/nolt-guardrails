# Install demo

`install.tape` is a [VHS](https://github.com/charmbracelet/vhs) script. It shows `nolt-guardrails init` copying the kit into an empty directory, filling the Harbor answers, and leaving existing files alone on a second run.

It is a scripted terminal recording of the installer. It is not a recording of an agent session. The before/after agent scene is `examples/before-after.md`, and that one is labeled as illustrative too.

## Record the GIF

From the repo root, with VHS installed. VHS needs `ttyd` and `ffmpeg` on the PATH.

```bash
vhs demo/install.tape
```

That writes `demo/install.gif`. Commit the GIF when you want the README to show it.

If `vhs` is not installed, the tape is still the demo. Install VHS from the Charmbracelet releases, then run the command above. Do not hand-edit the GIF.
