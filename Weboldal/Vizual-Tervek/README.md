# Tölgy Bank – látványterv (IKT projekt)

Kitalált bank, minden adat fiktív. Csak HTML, CSS és JavaScript: nincs szerver, nincs adatbázis, nem kell telepíteni semmit.

**Indítás:** dupla klikk az `index.html`-re, vagy közvetlenül bármelyik oldalra.

| Oldal | Belépés |
|---|---|
| `netbank.html` – netbank | `demo` / `demo1234`, utána SMS-kód (a képernyőn látszik, „Beírás” gomb) |
| `mobil.html` – mobilapp prototípus | PIN: `1234` |
| `admin.html` – admin panel | `admin` / `admin123` |

## Fájlok

```
index.html     indítóoldal
netbank.html   netbank
mobil.html     mobilapp prototípus telefonkeretben (+ Android Studio megfeleltetés)
admin.html     admin panel
bank-core.js   közös demo adatok és szabályok (utalás, kártyatiltás, ellenőrzések)
```

Mindhárom oldal a `bank-core.js`-ből kapja az adatokat, ezért annak ugyanabban a mappában kell lennie. Minden változás (utalás, tiltás, új ügyfél) csak az adott lapon él: újratöltéskor minden visszaáll alapállapotba, és az oldalak nem látják egymás változásait.

A számlaszámok érvényes magyar GIRO formátumúak (9-7-3-1 súlyozású ellenőrző jegy), a `999` bankkód kitalált.
