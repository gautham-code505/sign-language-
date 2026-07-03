const jsdom = require("jsdom");
const { JSDOM } = jsdom;
const fs = require("fs");

const html = fs.readFileSync("frontend/index.html", "utf8");

const virtualConsole = new jsdom.VirtualConsole();
virtualConsole.on("error", (...e) => {
    console.error("BROWSER ERROR:", ...e);
});
virtualConsole.on("jsdomError", (e) => {
    console.error("BROWSER JSDOM ERROR:", e);
});
virtualConsole.on("log", (...m) => {
    console.log("BROWSER LOG:", ...m);
});
virtualConsole.on("warn", (...m) => {
    console.warn("BROWSER WARN:", ...m);
});

const dom = new JSDOM(html, {
    url: "http://127.0.0.1:8000/",
    runScripts: "dangerously",
    resources: "usable",
    virtualConsole
});

setTimeout(() => {
    console.log("Done waiting.");
}, 5000);
