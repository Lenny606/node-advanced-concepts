const cluster = require("node:cluster");

if (cluster.isPrimary) {

    //index.js executed again in child mode
    cluster.fork(); //one child instance
    cluster.fork(); //second child instance
    cluster.fork(); //3rd child instance
} else {

    // CHILD - server
    const express = require("express");
    const app = express();

    function doHeavyWork(duration) {
        let start = Date.now();
        while (Date.now() - start < duration) {
        }
    }


    app.get("/test", (req, res) => {
        doHeavyWork(8000)
        res.send("Hello, World....!");
    })
    app.get("/fast", (req, res) => {
        doHeavyWork(500)
        res.send("FAST");
    })

    app.listen(3000);
}


