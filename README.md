# BB-komentokeskus — Big Brother Suomi 2026–2027

Julkinen, selaimessa toimiva seurantakeskus Big Brother Suomi 2026–2027 -talvikaudelle (alkaa 27.12.2026 klo 20:00 MTV3 & MTV Katsomo).

**Live-sivu:** https://sambbor.github.io/bb-komentokeskus/

## Ominaisuudet
- **Foorumi & 24/7 (oma välilehti):** Luettavat päiväkoosteet, **📺 24/7 Aikajana** (BB Plazan DC1/DC2-raportit päivittäin kellonajoilla), asukasketjujen parhaat mietteet, **🔥 Asukaspulssi**, kasvava **🏆 BB Plaza -suosikkibarometri (`▲/▼`)**, oma pysyvä **★ Leikekirja**, **📁 Linkit & Arkisto** sekä **+ Oma poiminta** (esim. Ylilaudan helmille).
- **Viralliset 14 asukasta & automaattinen synkronointi:** Kauden kaikki 14 asukasta (ja jatkossa häädöt / kesken kauden saapuvat asukkaat) päivittyvät tiedostosta `data/cast.json` suoraan selaimeesi **pyyhkimättä omia muistiinpanojasi, kuviasi tai ranking-järjestystäsi**.
- **BB-seinä, Drag & Drop -ranking & 🔗 1-klikkauksen ranking-linkki:** Järjestä asukkaat suosikista inhokkiin vetämällä, liitä kuvakaappaus korttiin (`Ctrl+V`), vie PNG-rankingkortti tai jaa Top 14 -listasi kaverille suoralla `#rank=...`-linkillä vertailunäkymään!
- **Suhdekartta 2.0 & `🔪` Selkäänpuukotus-tutka:** Piirrä liitot, kipinät, riidat ja taktiset kuviot ja näytä yhdellä napilla ketkä nimesivät omat liittolaisensa selän takana.
- **Nimeämiset & Kauden nimeämismatriisi:** Kirjaa 2p ja 1p nimeämiset viikoittain, seuraa kuka antoi pisteitä kenelle koko kauden matriisissa ja tarkista asukaskortista selviytymiset häätöäänestyksistä.
- **Automaattiset foorumikoosteet (2 h välein):** GitHub Actions päivittää `data/forum-digests.json`- ja `data/live-forums.json`-tiedostot joka 2. tunti ruuhkattomalla `:19`-minuutilla (`19 */2 * * *`).

## Tietosuoja & tallennus
- Kaikki omat rankingit, muistiinpanot, leikekirjan helmet, suhteet, kuvat ja nimeämiset tallentuvat paikallisesti omaan selaimeesi (`localStorage`). Voit varmuuskopioida kokonaisuuden JSON-tiedostona tai jakaa rankingisi 1-klikkauksen linkillä.
- Foorumikoosteet voi päivittää myös milloin tahansa käsin GitHubin **Actions → Päivitä BB-foorumikoosteet (2 h välein) → Run workflow** -painikkeesta.
