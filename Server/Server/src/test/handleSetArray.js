const { default: mongoose } = require("mongoose");
const killDublicate = require("../helpers/handleDublicatMongoId");

const arr = [1,2,3,5,1,2,1,2,1,2,3,4,6];
const arr2 = [new mongoose.Types.ObjectId("693dba9a2817d286f77f0185"), new mongoose.Types.ObjectId("693dba9a2817d286f77f0085")];

console.log(
    killDublicate(arr2)
);
