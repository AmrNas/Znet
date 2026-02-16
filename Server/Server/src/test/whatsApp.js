require("dotenv").config()
const sendMessagesInBatches = require("../helpers/sendMessagesInBatches")

/* const whatsAppService = require("../utils/whatsappService");

whatsAppService.sendMessage("0998025766", "Hello Moones How Are You")
    .then(e => {
        console.log("SUCCESS");
    })
    .catch(e => {
        console.log("FAILED");
    }) */

/* sendMessagesInBatches("A", [
    { _id: 1, phone: "0998025766" },
    { _id: 2, phone: "0998025766" },
    { _id: 3, phone: "0998025766" },
    { _id: 4, phone: "0998025766" },
    { _id: 5, phone: "0998025766" },
    { _id: 6, phone: "0998025766" },
], "HELLO HOW ARE YOU MAN", {
    batchSize: 3,
    delayBetweenBatches: 30000,
    totalTime: 5 * 60 * 1000
})
    .then(res => {
        console.log("SUCCESS", res);
    })
    .catch(err => {
        console.log("ERROR", err.message);
    }) */