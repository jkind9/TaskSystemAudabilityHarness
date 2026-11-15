// The page's client against a live API, without a browser: node ui/check_client.js <api url> <length> <width>
const { predict } = require("./client.js");
predict(process.argv[2], process.argv[3], process.argv[4]).then(text => console.log(text));
