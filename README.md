# BB-komentokeskus — Big Brother Suomi 2026–2027

Julkinen, selaimessa toimiva seurantakeskus Big Brother Suomi 2026–2027 -talvikaudelle (alkaa 27.12.2026 klo 20:00 MTV3 & MTV Katsomo).

**Live-sivu:** https://sambbor.github.io/bb-komentokeskus/

## Ominaisuudet
- **Foorumi & Mietteet (oma välilehti):** Luettavat päiväkoosteet, BB Plazan 24/7-live-raportit ja asukaspohdinnat, BB Suomi Fanisivujen uutis- ja mielipidekoosteet, Tappara.co:n uusimmat kommentit, **Asukaspulssi** (kenestä foorumeilla puhutaan eniten juuri nyt), oma pysyvä **★ Leikekirja**, 1 klikkauksen vienti Tapahtumalokiin sekä **+ Oma poiminta** (esim. Ylilaudan helmille).
- **Viralliset 14 asukasta & automaattinen synkronointi:** Kauden kaikki 14 asukasta (ja jatkossa häädöt / kesken kauden saapuvat asukkaat) päivittyvät tiedostosta `data/cast.json` suoraan selaimeesi **pyyhkimättä omia muistiinpanojasi, kuviasi tai ranking-järjestystäsi**.
- **BB-seinä & Drag & Drop -ranking:** Järjestä asukkaat suosikista inhokkiin vetämällä, liitä kuvakaappaus suoraan korttiin (`Ctrl+V` kortin päällä) ja vie jaettava PNG-rankingkortti (`▲/▼` muutoksilla).
- **Suhdekartta 2.0 & `🔪` Selkäänpuukotus-tutka:** Piirrä liitot, kipinät, riidat ja taktiset kuviot ja näytä yhdellä napilla ketkä nimesivät omat liittolaisensa selän takana.
- **Nimeämiset & Kauden nimeämismatriisi:** Kirjaa 2p ja 1p nimeämiset viikoittain, seuraa kuka antoi pisteitä kenelle koko kauden matriisissa ja tarkista asukaskortista selviytymiset häätöäänestyksistä.
- **Automaattiset 4×/pv foorumikoosteet:** GitHub Actions päivittää `data/forum-digests.json`- ja `data/live-forums.json`-tiedostot automaattisesti 4 kertaa päivässä Suomen talviaikaa (**08:07, 14:07, 19:07 ja 23:30 EET**).

## Tietosuoja & tallennus
- Kaikki omat rankingit, muistiinpanot, leikekirjan helmet, suhteet, kuvat ja nimeämiset tallentuvat paikallisesti omaan selaimeesi (`localStorage`). Voit varmuuskopioida tai jakaa kokonaisuuden JSON-tiedostona yläpalkista.
- Foorumikoosteet voi päivittää myös milloin tahansa käsin GitHubin **Actions → Päivitä BB-foorumikoosteet (4×/pv EET) → Run workflow** -painikkeesta.
