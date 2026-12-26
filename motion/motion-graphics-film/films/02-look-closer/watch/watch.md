# 02-look-closer

One zoom through an eye, a record, an orange, a clock, a speaker, an egg and a sunset, into an eye again; the word "Look" uses two of them as its o's.

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 60 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): none found
- Sound hits: 0.42, 0.83, 1.55, 2.02, 3.31, 3.42, 4.17, 4.58

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #f9a3c9 71% #353543 9% #f6e5d6 9% #9b7179 6% #1d917e 5% | fast (8.2) | -15 dB | 0.42 |
| 0.5 | #241c33 49% #ed8c26 25% #67495e 15% #9e8192 7% #1d939e 4% | fast (12.3) | -14 dB | 0.83 |
| 1.0 | #fb8014 58% #f7decc 14% #2c37e7 11% #ecab6a 9% #423488 8% | fast (9.9) | -16 dB |  |
| 1.5 | #2835f0 46% #604fbb 31% #df822f 11% #391e4b 7% #eeb6bd 5% | fast (16.3) | -11 dB | 1.55 |
| 2.0 | #5623c1 37% #331b4b 30% #eb9728 12% #e77cac 12% #f7e1e4 9% | fast (10.0) | -14 dB | 2.02 |
| 2.5 | #faefe9 43% #f188b4 29% #ee9e3a 19% #3238be 5% #42c8af 5% | fast (5.8) | -12 dB |  |
| 3.0 | #f8c038 51% #f9ebd8 15% #342f63 15% #5cd3c0 10% #d7b5a6 9% | fast (9.1) | -15 dB | 3.31 3.42 |
| 3.5 | #f99ac4 44% #7f667b 5% #32243f 5% | fast (6.7) | -14 dB |  |
| 4.0 | #f99ac4 42% #22182b 9% #ac7790 7% #4e5562 4% | slow (0.7) | -16 dB | 4.17 |
| 4.5 | #faa4cb 78% #22172c 9% #b57995 7% #584764 5% | slow (0.5) | -15 dB | 4.58 |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
