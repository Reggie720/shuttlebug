# Classic-film expansion research queue

Owner requirement: Shuttlebug remains a self-contained service. Only add titles when the specific film copy has verified streaming rights and a direct Roku-compatible MP4/HLS source. Never add an external watch link or point viewers to another channel.

## Added to the Roku catalog on 2026-12-19

Nine titles are cleared in the Roku catalog with US public-domain review records and direct H.264 MP4 sources. Lady Gangster remains in the master catalog on hold until its stream codec is verified. Roku CI validation passed in run 50542758307 with 31 cleared titles in the generated developer package. Browser/catalog partner tests are also passing; actual Roku TV playback is still awaiting owner testing. Actual Roku TV playback is still awaiting owner testing.

- **The Lucky Texan (1934)** — Western; Internet Archive item identifies the film as Public Domain and exposes a direct H.264 MP4.
- **West of the Divide (1934)** — Western; Internet Archive item identifies the film as Public Domain and exposes a direct H.264 MP4.
- **The Man from Utah (1934)** — Western; Internet Archive item identifies the film as Public Domain and exposes a direct H.264 MP4.
- **The Stranger (1946)** — black-and-white film noir; Internet Archive item and Commons rights record identify US public-domain status; direct H.264 MP4 available.
- **The Dawn Rider (1935)** — Western; direct H.264 MP4 and US public-domain review recorded.
- **The Star Packer (1934)** — Western; direct H.264 MP4 and US public-domain review recorded.
- **Randy Rides Alone (1934)** — Western; direct H.264 MP4 and US public-domain review recorded.
- **Gang Bullets (1938)** — gangster/crime film; the 1965 and 1966 official US copyright renewal volumes were manually checked and no renewal entry was found; direct H.264 MP4 recorded.
- **Sagebrush Trail (1933)** — Western starring John Wayne; public-domain rights record and direct H.264 MP4 recorded.
- **Lady Gangster (1942)** — US public-domain gangster film found, but held out of the watchable Roku catalog because the Archive copy only exposes MPEG4/512kb MPEG4 options, not a verified H.264 stream.

The public-domain findings above are for US distribution. Review territory-specific rights before making the channel available outside the United States.

## High-priority next titles

- **Dracula (1931)** — Do not stream before **2027-01-01**. The film remains under US copyright through 2026 and enters the US public domain on January 1, 2027. After that date, verify the exact film copy, soundtrack/restoration and Roku-compatible MP4 before adding. Sources: https://publicreel.org/film/9138 and https://blog.archive.org/2026/12/07/frankenstein-dracula-pd/
- **The Public Enemy (1931)** — classic James Cagney gangster film; US public-domain entry is January 1, 2027. Verify the exact stream and any edition-specific material after that date. Source: https://cspd.law.duke.edu/publicdomainday/2027
- **Frankenstein (1931)** — adjacent classic-monster title; US public-domain entry is January 1, 2027. Verify the exact stream and edition-specific material after that date. Source: https://cspd.law.duke.edu/publicdomainday/2027
- **Little Caesar (1931)** — US public domain since January 1, 2026 because its copyright was registered in 1930; the Commons copy is AV1/Opus WebM with a 360p MPEG-4 transcode, not a verified Roku H.264 MP4. Find a suitable direct H.264 MP4 before adding. Source: https://commons.wikimedia.org/wiki/File:Little_Caesar_(1931).webm
- **Smart Money (1931)** — classic Edward G. Robinson/James Cagney gangster picture; US public-domain entry is January 1, 2027. Verify the exact film copy and H.264 MP4 after that date.

## Research holds — not watchable in Shuttlebug yet

- **Nosferatu (1922)** — underlying film is public domain, but one surfaced Internet Archive MP4 is a Blu-ray rip; its restoration, soundtrack and copy provenance need separate review. Do not use that copy until cleared. Source: https://archive.org/details/nosferatu-1922-by-f.-w.-murnau
- **D.O.A. (1949)** — US public-domain status is indicated, but the currently verified Commons copy is OGV rather than Roku MP4. Find and verify a direct MP4 before adding. Source: https://commons.wikimedia.org/wiki/File:DOA,_1949.ogv
- **The Great Train Robbery (1903)** — the film is public domain, but the Internet Archive copy found carries a CC BY-NC-SA license and a later soundtrack; that copy is not approved for commercial streaming. Find a separate rights-clear copy or leave out. Source: https://archive.org/details/TheGreatTrainRobbery_555
- **The Doorway to Hell (1930)** — a strong early gangster candidate with a US public-domain Commons record and an Internet Archive MP4, but the exact MP4 codec has not been confirmed as H.264. Do not add until the stream format is verified. Source: https://commons.wikimedia.org/wiki/File:The_Doorway_to_Hell_(1930).webm
- **The Big House (1930)** — related black-and-white crime/prison drama; Archive lists MP4 copies, but the exact source codec and source-copy details still need review. Do not add until verified.

## Operating rule

A title in this research queue is not a watchable catalog title. The Roku catalog is built only from exact catalog entries that match a `reviewed` rights-register record and have a direct HTTPS MP4/HLS stream. Device playback must still be tested after each package build.

## Owner's Roku test after installation

1. Confirm the new classic titles appear under Movies/Western, Gangster and Film Noir.
2. Confirm the five December 19 episodes appear individually in Newly Added Episodes.
3. Play a short film: it should start with no opening commercial, pause for two mid-roll breaks, play three local promos in each break, and resume the film afterward.
4. Confirm every title plays inside Shuttlebug's player and no selection opens another channel or service.
