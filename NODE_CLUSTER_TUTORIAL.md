# Tutorial: Nastavení Clusteru v Node.js

Tento návod vás provede základy modulu `node:cluster`, který umožňuje Node.js aplikacím využívat více jader procesoru a tím zvýšit výkon a stabilitu.

## 1. Co je to Node.js Cluster?

Node.js běží standardně v jednom vlákně (single-threaded). To znamená, že i když máte procesor s 16 jádry, standardní Node.js aplikace využije pouze jedno. Modul `cluster` vám umožní vytvořit síť "worker" procesů, které sdílejí stejný port serveru.

## 2. Proč používat Cluster?

- **Škálovatelnost:** Využijete plný výkon vícejádrových procesorů.
- **Vysoká dostupnost:** Pokud jeden worker spadne, ostatní stále vyřizují požadavky.
- **Zero-downtime:** Můžete restartovat workery postupně bez přerušení provozu.

## 3. Praktická implementace

Zde je příklad, jak upravit váš startovací soubor (např. `bin/www` nebo `app.js`):

```javascript
const cluster = require('node:cluster');
const http = require('node:http');
const numCPUs = require('node:os').availableParallelism(); // Získá počet jader
const process = require('node:process');

if (cluster.isPrimary) {
  console.log(`Primární proces ${process.pid} běží`);

  // Vytvoření workerů pro každé jádro CPU
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // Sledování ukončení workeru
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} spadl. Spouštím nový...`);
    cluster.fork();
  });

} else {
  // Workery sdílejí TCP spojení
  // Zde by byl váš kód pro Express aplikaci
  const app = require('./app'); 
  const port = 3000;
  
  app.listen(port, () => {
    console.log(`Worker ${process.pid} nastartován na portu ${port}`);
  });
}
```

## 4. Klíčové koncepty

### Primary (dříve Master)
Hlavní proces, který neprovádí samotnou logiku aplikace, ale stará se o správu (forkování) workerů.

### Worker
Samostatný proces aplikace. Pokud jeden worker vyčerpá paměť nebo spadne, neovlivní to ostatní běžící workery.

### Sdílení portu
I když běží více procesů, všechny "poslouchají" na stejném portu (např. 3000). Operační systém se stará o distribuci příchozích požadavků mezi workery (standardně Round-Robin).

## 5. Produkční doporučení: PM2

I když je nativní modul `cluster` skvělý, v produkci se nejčastěji používá proces manažer **PM2**, který řeší klasterování automaticky na pozadí.

**Spuštění v cluster módu pomocí PM2:**
```bash
# Spustí aplikaci a automaticky detekuje počet jader
pm2 start app.js -i max
```

## 6. Na co si dát pozor

- **Stavovost (State):** Workery nesdílejí paměť. Data v globálních proměnných nebudou dostupná v jiném workeru. Používejte Redis nebo databázi pro sdílení session.
- **Zatížení:** Nepoužívejte cluster v malých kontejnerech (např. Docker s limitem 0.5 CPU), tam by mohl výkon spíše uškodit kvůli režii na správu procesů.
