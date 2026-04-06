const cluster = require("node:cluster");

if (cluster.isPrimary) {

    //index.js executed again in child mode
    cluster.fork();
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

    app.listen(3000);
}


