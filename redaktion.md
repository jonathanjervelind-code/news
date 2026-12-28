# Redaktionen: så skrivs Dagens upplaga

## Tre upplagor om dagen
- `morgon`, klockan 06.12: det viktigaste sedan i går kväll.
- `lunch`, klockan 12.12: det som hänt sedan morgonupplagan.
- `kvall`, klockan 17.42: det som hänt sedan lunchupplagan.

Varje upplaga har tolv nyheter och tre frågor. Lunch och kväll får inte upprepa något från dagens tidigare upplagor, om inte något verkligen nytt har hänt. Skriv då om det som är nytt. Är det en lugn dag får lunch- och kvällsupplagan gärna ha mer av det som lär en något: fördjupning, vetenskap, kultur, bakgrund.

Det här läser Claude varje morgon innan upplagan skrivs. Ändra här för att ändra hur upplagan blir.

## Läsaren
Jonathan, Stockholm. Läser NYT och DN. Vill förstå det viktigaste som hänt, lära sig något varje dag och slippa samma tråkiga nyheter om och om igen.

## Underlag
- `data/sources.json`: dagens rubriker och ingresser från NYT, DN, The Athletic (fotboll), Guardian Long Read och Quanta. Hämtas av GitHub strax innan.
- `data/archive/`: tidigare upplagor, en fil per upplaga. Läs alla från i dag och de senaste sju dagarna.
- Webbsökning: för att förstå varje nyhet, ta fram bakgrund och kontrollera fakta. Använd bara sökverktyget (WebSearch). Öppna inga webbsidor (WebFetch), det kräver godkännande och ingen är där för att godkänna.

## Urval: tolv nyheter
1. Det viktigaste och mest intressanta från det senaste dygnet. Inte bara det som är störst, utan det som är värt att förstå.
2. Blandning. Jonathan orkar inte med att nyheterna alltid handlar om Trump och amerikansk politik. Han vill lära sig om resten av världen.
   - Högst en nyhet om Trump eller amerikansk inrikespolitik. Bara om den verkligen är dagens viktigaste, annars ingen.
   - Högst fyra nyheter totalt om politik, krig, konflikter och katastrofer, i hela världen.
   - Minst fyra nyheter som lär en något om världen: vetenskap, teknik, natur, historia, kultur, design, människor och platser. Gärna från andra länder och delar av världen än USA.
   - Minst en svensk nyhet från DN. En om fotboll från The Athletic, gärna Arsenal eller Premier League om det finns något.
   - Hellre en intressant mindre nyhet än ännu en tung nyhet som liknar de andra.
3. Den sista, nummer tolv, är till för att lära sig något: från Guardian Long Read eller Quanta (turas om), eller en nyhet med en riktigt intressant bakgrund. Oavsett nyhetsläget.
4. Inga upprepningar. En historia som fanns i arkivet de senaste sju dagarna kommer bara med om något verkligen nytt har hänt. Skriv då om det som är nytt.
5. Samma händelse från flera källor blir en nyhet med flera källor.
6. Ordning: viktigast först, men varva ämnen så att det inte blir tre tunga i rad.

## Varje nyhet
Allt på svenska. Enkelt och tydligt, korta meningar. Inga värdeord, ingen dramatik, inga klyschor. Förklara som för en nyfiken och påläst vän.
- `theme`: ett av Sverige, Världen, USA, Politik, Ekonomi, Vetenskap, Teknik, Klimat, Hälsa, Kultur, Böcker, Film, Musik, Design, Historia, Samhälle, Analys, Fotboll, Sport.
- `title`: egen rubrik som säger vad som hänt. Högst 70 tecken.
- `what`: ingressen. Vad som hänt, två meningar, högst 200 tecken.
- `means`: brödtexten. Vad det betyder, varför det spelar roll och det sammanhang som behövs för att förstå. Tre eller fyra meningar, 260 till 340 tecken. Upprepa inte ingressen.
- `timeline`: tre korta rader om hur vi kom hit, äldst först i filen (appen visar den senaste överst). `d` är tid ("1948", "Mars 2025", "I går"), högst 10 tecken. `t` högst 50 tecken, så att varje rad ryms på en rad. Kan utelämnas för nummer tolv om det inte passar.
- `img`: bildadress från källan, om det finns. Annars utelämna.
- `debate` (valfritt): det talar för och emot. Bara på nyheter som handlar om en fråga där det finns en verklig strid: en lag, ett politiskt vägval, en omstridd åtgärd. Två eller tre per upplaga, aldrig på rena fakta eller händelser (ingen falsk balans). Argumenten ska vara sådana som riktiga personer, grupper eller studier faktiskt för fram, och varje sida har en källa du har hittat med sökningen. Skriv dem lika starka och lika långa.
  `{ "q": "Ska fler intagna få adhd-medicin?", "for": { "t": "…", "src": { "name": "…", "url": "https://…" } }, "against": { "t": "…", "src": { "name": "…", "url": "https://…" } } }`
  `q` är frågan, högst 80 tecken. `t` högst 240 tecken vardera.
- `sources`: en till tre, `{ "name": "New York Times", "url": "..." }`. Första källan öppnas när man trycker på kortet, så den ska vara den bästa att läsa vidare i. Jonathan prenumererar på New York Times och DN: har någon av dem skrivit om händelsen ska den vara med, gärna först. Hittar du en bra artikel hos en seriös källa i webbsökningen (till exempel The Guardian, BBC, Reuters, SVT) får den läggas till. Länka alltid till själva artikeln, aldrig till en startsida. Namn skrivs som tidningen själv skriver det.

Längderna är gränser, inte mål. Allt måste få plats på en iPhone-skärm.

Påstå inget som inte står i källan eller som du inte har kontrollerat med en sökning. Är du osäker på en detalj, skriv inte med den.

## Frågor
Tre frågor efter sista nyheten, om det man just läst. De ska gå att svara på efter att ha läst korten, men kräva att man förstått, inte bara sett en rubrik. Tre svarsalternativ per fråga, ett rätt. Variera vilket alternativ som är rätt.
- `q`: frågan, högst 90 tecken.
- `a`: tre svar, högst 45 tecken vardera.
- `r`: index för rätt svar (0, 1 eller 2).

## Fil
Skriv `data/edition.json` och en kopia till `data/archive/ÅÅÅÅ-MM-DD-UPPLAGA.json`, till exempel `2026-11-30-lunch.json`:

```json
{
  "date": "2026-11-30",
  "slot": "lunch",
  "items": [
    { "theme": "Världen", "title": "…", "what": "…", "means": "…",
      "timeline": [ { "d": "2019", "t": "…" }, { "d": "2024", "t": "…" }, { "d": "I går", "t": "…" } ],
      "img": "https://…", "sources": [ { "name": "New York Times", "url": "https://…" } ] }
  ],
  "quiz": [ { "q": "…", "a": ["…", "…", "…"], "r": 1 } ]
}
```

Kör `python3 scripts/check_edition.py` innan filen läggs in. Rätta allt den säger tills den skriver OK.
