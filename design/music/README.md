# First Light: the music of the 3D video

6.19.2 (Bharat, 25 Dec 2026, 02:02: "build the music for the video too"). An own composition, written as code
(`score.py`), played by recorded instruments that are free for every use, commercial too, without a mention (CC0): VS
Chamber Orchestra 2 Community Edition and the Versilian Community Sample Library, by Versilian Studios. **Nothing in it is
taken from another song.** It belongs to ST Green like the rest of the app.

| | |
|---|---|
| Tempo, key | 120 to the minute (a bar is 2 seconds, a beat 12 frames of the video), D major |
| Instruments | Grand piano, violins, violas, cellos, double bass, harp, flute, horn, marimba, glockenspiel; bass drum, claps, shaker, cymbal, wind chimes, triangle |
| Parts | A round the roof (4 bars, or 3), B the structure (2), C the sun over the day (4: the melody climbs through the morning, its top note on solar noon, the minor chord of the evening), D the wiring (2), E the last card (one landing, a long ring) |
| Two versions | The whole band; piano, strings and harp alone (`SOFT` in `score.py`) |
| In the app | `www/audio/first-light.opus`, `first-light-soft.opus`: the parts one after the other, each with its own ringing out. Where each stands: `first-light.json` here, `PARTS` in `www/js/video.js` (a test holds the two together) |

## Making it again

```
python3 fetch.py            # the recordings, 1.1 GB, into /tmp/suryax-music (WORK=<folder> for another place)
python3 -I bank.py          # the true pitch of every recorded note, measured (20 s)
python3 tune.py             # the plucked notes measured once more as they are played; checks every written note
python3 tune.py             # (the second time with those corrections)
python3 out.py              # first-light.opus, its json, three whole versions as wav to listen to
python3 out.py soft
```

Needs numpy, scipy, gcc and ffmpeg. The same recordings give the same music to the sample: every chance in it (a few
thousandths of a second, half a decibel) has a fixed seed. A change of the parts' lengths goes into `PARTS` in `video.js`.

## How it was judged

It was made without ears: by numbers. Every played note is the written one within a few cents (`tune.py`); the balance of
the bands was laid beside the song used before; -15 LUFS as a whole, the loudest moment on the noon of the sun's shot; no
clicks; heard through a phone's small speaker (over 320 Hz, one channel) it loses 3 dB, the song before lost 5. **Whether it is
beautiful only an ear can say**: open point 556.
