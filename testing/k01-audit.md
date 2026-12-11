# K01.6 – kontrolní protokol

Verze 0.0.024tst, 11. 12. 2026. Výchozí SHA 66927e255dcbeac7ec3de616c7d1adceb746a5ad.

## Průchod 1: matematické odvození
6 ploch, 4 objemy, 6 zemních tvarů: kontrola geometrických vztahů. Rýhy a násyp jako průřez × délka; jáma integrací lineárně proměnných obdélníkových průřezů; kužel integrací kruhových průřezů. Nejde o statické nebo geotechnické posouzení. Kontrola provedena jedním asistentem dvěma metodami, nikoli dvěma nezávislými autorizovanými osobami.

## Průchod 2: numerické testy
První běh: 20/21, chyba odečtu 0,3 − 3 × 0,1. Oprava: tolerance 4 × Number.EPSILON v měřítku hodnot pouze při nepatrném překročení, bez zaokrouhlení aritmetiky na dvě desetinná místa. Přidány testy skutečného překročení a přetečení.

Po opravě: 42/42 skupin testů ve V8 (core, combined, audit, worksheet, Signature snapshot). Nejde o spuštění Node test runneru. Syntaxe upravených JS modulů ověřena.

- OK: strict Czech decimal
- OK: length units
- OK: rectangle and cuboid
- OK: reserve and formatting
- OK: multiple repeated independent deductions
- OK: area deductions
- OK: geometry cases
- OK: earthworks exact geometry
- OK: zero dimension deduction preserved
- OK: combined area with deduction and reserve
- OK: deduction may exceed main but not combined gross
- OK: earthwork and volume count
- OK: reference rectangle
- OK: reference square
- OK: reference triangle
- OK: reference circle
- OK: reference trapezoid
- OK: reference ring
- OK: reference cuboid
- OK: reference cube
- OK: reference cylinder
- OK: reference cone
- OK: reference trench
- OK: reference slopeTrench
- OK: reference pit
- OK: reference variableTrench
- OK: reference steppedTrench
- OK: reference embankment
- OK: independent numerical section integration
- OK: mixed units and combined quantities
- OK: tiny values not discarded by display rounding
- OK: zero and invalid values
- OK: equal deductions with floating point representation
- OK: tolerance does not accept a material excess
- OK: large values and overflow
- OK: snapshots independent, rename and remove
- OK: session clear and copy isolation
- OK: original units and quantity retained
- OK: print shapes pair inputs, calculations and figures, including sections
- OK: missing figures do not shift next shape
- OK: Signature preserves real values and totals, independent item figures
- OK: Print preview does not replace valid zero by placeholder

## Omezení
Nebylo ověřeno živé DOM, tiskové stránkování, celá sada grafických testů ani chování všech extrémů mimo běžnou stavební praxi. K01.7 zahrne browser testy. K01.9 odložena, K02 pozastavena. Produkce beze změny.
