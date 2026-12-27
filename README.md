# BB-komentokeskus — Big Brother Suomi 2026–2027

Julkinen, selaimessa toimiva seurantakeskus Big Brother Suomi 2026–2027 -talvikaudelle (alkaa 27.12.2026 klo 20:00 MTV3 & MTV Katsomo).

**Live-sivu:** https://sambbor.github.io/bb-komentokeskus/

## Ominaisuudet
- **Viralliset 14 asukasta & automaattinen synkronointi:** Kauden kaikki 14 asukasta (ja jatkossa häädöt / kesken kauden saapuvat asukkaat) päivittyvät tiedostosta `data/cast.json` suoraan selaimeesi **pyyhkimättä omia muistiinpanojasi, kuviasi tai ranking-järjestystäsi**.
- **BB-seinä & Drag & Drop -ranking:** Järjestä asukkaat suosikista inhokkiin vetämällä, liitä kuvakaappaus suoraan korttiin (`Ctrl+V` kortin päällä) ja vie jaettava PNG-rankingkortti (`▲/▼` muutoksilla).
- **Suhdekartta 2.0 & `🔪` Selkäänpuukotus-tutka:** Piirrä liitot, kipinät, riidat ja taktiset kuviot ja näytä yhdellä napilla ketkä nimesivät omat liittolaisensa selän takana.
- **Nimeämiset & Kauden nimeämismatriisi:** Kirjaa 2p ja 1p nimeämiset viikoittain, seuraa kuka antoi pisteitä kenelle koko kauden matriisissa ja tarkista asukaskortista selviytymiset häätöäänestyksistä.
- **Pikakirjaus + BB Plaza -kopiointi:** Kirjaa 24/7-tapahtumat kellonajalla (`HH:MM`) ja asukas-tägeillä suoraan sivun yläosasta (`N`-pikanäppäin) ja kopioi valmis liveketju-muotoilu leikepöydälle.
- **Automaattiset klo 08:00 ja 19:00 foorumibriefit:** GitHub Actions hakee kahdesti päivässä (klo 08:00 ja 19:00 Suomen aikaa) tuoreimmat nostot tiedostoon `data/live-forums.json` (BB Plaza, Suomen uutiset, BB Suomi Fanisivut, Reddit r/Suomi sekä Tappara.co / Ylilauta /tv -linkit).

## Tietosuoja & tallennus
- Kaikki omat rankingit, muistiinpanot, suhteet, kuvat ja nimeämiset tallentuvat paikallisesti omaan selaimeesi (`localStorage`). Voit varmuuskopioida tai jakaa kokonaisuuden JSON-tiedostona yläpalkista.
- Foorumibriefin voi päivittää myös milloin tahansa käsin GitHubin **Actions → Päivitä BB-foorumisyöte → Run workflow** -painikkeesta.
