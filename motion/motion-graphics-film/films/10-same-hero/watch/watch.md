# 10-same-hero

One run cycle passes through eight art styles, then a frame slices all eight together: "Same hero. Any world.".

Look at `watch.webp` first: frames every 0.125 s, read left to right, with their sound underneath. `film.mp4` is a small copy that plays. How it was made: `../../../references/films.md`.

- Copy measured here: 1920x1080, 30 fps, 5.00 s, with sound
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): none found
- Sound hits: 0.12, 0.75, 0.96, 1.25, 1.48, 1.75, 2.46, 2.96, 3.13, 4.50

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
| 0.0 | #6e6758 27% #4a463b 25% #c3b79d 21% #958c77 21% #11100d 6% | fast (9.1) | -8 dB | 0.12 |
| 0.5 | #0a0417 34% #6542a5 27% #2c194a 19% #b98cea 16% #928348 5% | fast (12.9) | -15 dB | 0.75 0.96 |
| 1.0 | #3b2068 46% #6d3932 23% #c15573 16% #509d8e 9% #e8d69d 6% | fast (7.0) | -14 dB | 1.25 1.48 |
| 1.5 | #439046 30% #769bcd 24% #496cc2 23% #5a9c82 12% #a58c51 12% | fast (8.4) | -14 dB | 1.75 |
| 2.0 | #e7e0cb 50% #c3bcae 23% #9a938a 11% #c94e3f 9% #4a4444 7% | fast (8.7) | -13 dB | 2.46 |
| 2.5 | #f7d398 36% #ea6b56 25% #458798 23% #9192b7 9% #f8f5e3 7% | fast (6.5) | -13 dB | 2.96 |
| 3.0 | #6195a5 27% #352e91 25% #e23879 19% #bf962d 18% #c4c0c9 11% | fast (26.2) | -14 dB | 3.13 |
| 3.5 | #f4fafc 34% #79b6ee 28% #3274d1 19% #badff5 17% | fast (9.2) | -18 dB |  |
| 4.0 | #3f83d0 25% #4a3e41 24% #9e8c83 20% #d6e4ef 17% #4bb961 13% | fast (17.4) | -14 dB |  |
| 4.5 | #b5a285 24% #6f6b5c 23% #3c88ca 21% #231b31 18% #dfe8ef 15% | fast (5.2) | -17 dB | 4.50 |

Measured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.
