// test-excel.js
const ExcelJS = require('exceljs');
async function test() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Test');
    worksheet.addRow(['Test Header', 'Another Header']);
    worksheet.addRow(['Data 1', 'Data 2']);
    
    await workbook.xlsx.writeFile('./test-output.xlsx');
    console.log('Test file saved as test-output.xlsx');
}
test();