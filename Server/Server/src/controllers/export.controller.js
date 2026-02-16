const Payment = require("../models/Payment");
const asyncHandler = require("../utils/asyncHandler");
const ExcelJS = require('exceljs');
const DateRangeHandler = require("../utils/dateRangeHandler");
const Subscriber = require("../models/Subscriber");
const Area = require("../models/Area");
const responseService = require("../utils/responseService");
const Tower = require("../models/Tower");

// Column index for Amount (USD) in payment worksheets (1-based)
const PAYMENT_AMOUNT_COL = 6;

const PAYMENT_COLUMNS = [
    { header: "No.", key: "index", width: 8 },
    { header: 'Subscriber Name', key: 'name', width: 25 },
    { header: 'Subscriber Phone', key: 'phone', width: 15 },
    { header: 'Exchange Rate', key: 'exchangeRate', width: 12 },
    { header: 'Paid Months', key: 'paidMonths', width: 12 },
    { header: 'Amount (USD)', key: 'amountUSD', width: 15 },
    { header: 'Agent Name', key: 'agent', width: 20 },
    { header: 'Date', key: 'createdAt', width: 12 }
];

const SUBSCRIBER_COLUMNS = [
    { header: "No.", key: "index", width: 8 },
    { header: 'Subscriber Name', key: 'name', width: 25 },
    { header: 'Subscriber Phone', key: 'phone', width: 15 },
    { header: 'Area', key: 'area', width: 20 },
    { header: 'Plan', key: 'plan', width: 20 },
    { header: 'Date', key: 'createdAt', width: 12 }
];

class ExportController {
    formatDate(date) {
        if (!date || !(date instanceof Date)) return 'N/A';
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    safeFilename(name) {
        return (name || '').replace(/\s+/g, '-').replace(/[^\w\-.]/gi, '');
    }

    fillHeaderRow(worksheet, columns) {
        const headerRow = worksheet.getRow(1);
        columns.forEach((col, i) => {
            headerRow.getCell(i + 1).value = col.header;
        });
        headerRow.font = { bold: true };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFE0E0E0' }
        };
    }

    async sendEmptyExcel(res, message, filename, colSpan = 'A1:H1') {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sheet1');
        worksheet.addRow([message]);
        worksheet.mergeCells(colSpan);
        const cell = worksheet.getCell(colSpan.split(':')[0]);
        cell.alignment = { horizontal: 'center' };
        cell.font = { italic: true };
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    }

    addTotalRowToPayments(worksheet, totalAmount) {
        worksheet.addRow([]);
        const totalRow = worksheet.addRow([]);
        totalRow.getCell(1).value = 'TOTAL';
        totalRow.getCell(PAYMENT_AMOUNT_COL).value = totalAmount;
        totalRow.getCell(PAYMENT_AMOUNT_COL).numFmt = '$#,##0.00';
        totalRow.eachCell((cell) => {
            cell.font = { bold: true };
        });
        return worksheet;
    }

    exportPayments = asyncHandler(async (req, res) => {
        const dateRange = DateRangeHandler.parseDateRange(req.query);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Payments');
        worksheet.columns = PAYMENT_COLUMNS;
        this.fillHeaderRow(worksheet, PAYMENT_COLUMNS);

        const payments = await Payment.find({}).populate("subscriber agent").sort({ createdAt: -1 });

        if (!payments || payments.length === 0) {
            worksheet.addRow(['No payments found for the selected date range']);
            worksheet.mergeCells('A2:H2');
            worksheet.getCell('A2').alignment = { horizontal: 'center' };
            worksheet.getCell('A2').font = { italic: true };
        } else {
            const mappedPayments = payments.map((payment, index) => ({
                _id: payment._id,
                index: (index + 1),
                agent: payment.agent ? payment.agent.name : 'Unknown Agent',
                name: payment.subscriber ? payment.subscriber.name : 'Unknown Subscriber',
                phone: payment.subscriber ? payment.subscriber.phone : 'N/A',
                amountUSD: payment.amountUSD || 0,
                createdAt: this.formatDate(payment.createdAt),
                exchangeRate: payment.exchangeRate || 0,
                paidMonths: payment.paidMonths || 0
            }));

            const total = mappedPayments.reduce((sum, payment) => {
                return sum + (Number(payment.amountUSD) || 0);
            }, 0);

            mappedPayments.forEach(payment => {
                const row = worksheet.addRow(payment);
                row.getCell(PAYMENT_AMOUNT_COL).numFmt = '$#,##0.00';
            });

            this.addTotalRowToPayments(worksheet, total);

            const summaryRow = worksheet.rowCount + 1;
            worksheet.mergeCells(`A${summaryRow}:H${summaryRow}`);
            worksheet.getCell(`A${summaryRow}`).value = `Total Payments: ${mappedPayments.length} | Total Amount: $${total.toFixed(2)} | Date Range: ${this.formatDate(dateRange.start)} to ${this.formatDate(dateRange.end)}`;
            worksheet.getCell(`A${summaryRow}`).font = { italic: true };
        }

        const name = `payments-report-${new Date().getTime()}`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${name}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    })

    exportPaymentsByArea = asyncHandler(async (req, res, next) => {
        try {
            const id = req.params.id;
            const area = await Area.findById(id).populate('assignedAgent');

            if (!area) {
                return next(responseService.error(404, "This Area Does Not Exist", "NOT_FOUND"));
            }

            const dateRange = DateRangeHandler.parseDateRange(req.query);

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Payments by Area');
            worksheet.columns = PAYMENT_COLUMNS;
            this.fillHeaderRow(worksheet, PAYMENT_COLUMNS);

            const agentId = area.assignedAgent?._id ?? area.assignedAgent ?? null;
            const payments = await Payment.find({
                createdAt: {
                    $gte: dateRange.start,
                    $lte: dateRange.end
                },
                agent: agentId
            }).populate("subscriber agent").sort({ createdAt: -1 });

            if (!payments || payments.length === 0) {
                worksheet.addRow([`No payments found for area: ${area.name}`]);
                worksheet.mergeCells('A2:H2');
                worksheet.getCell('A2').alignment = { horizontal: 'center' };
                worksheet.getCell('A2').font = { italic: true };
            } else {
                const mappedPayments = payments.map((payment, index) => ({
                    _id: payment._id,
                    index: (index + 1),
                    agent: payment.agent ? payment.agent.name : 'Unknown Agent',
                    name: payment.subscriber ? payment.subscriber.name : 'Unknown Subscriber',
                    phone: payment.subscriber ? payment.subscriber.phone : 'N/A',
                    amountUSD: payment.amountUSD || 0,
                    createdAt: this.formatDate(payment.createdAt),
                    exchangeRate: payment.exchangeRate || 0,
                    paidMonths: payment.paidMonths || 0
                }));

                const total = mappedPayments.reduce((sum, payment) => {
                    return sum + (Number(payment.amountUSD) || 0);
                }, 0);

                mappedPayments.forEach(payment => {
                    const row = worksheet.addRow(payment);
                    row.getCell(PAYMENT_AMOUNT_COL).numFmt = '$#,##0.00';
                });

                this.addTotalRowToPayments(worksheet, total);

                const areaInfoRow = worksheet.rowCount + 1;
                worksheet.mergeCells(`A${areaInfoRow}:H${areaInfoRow}`);
                const agentName = area.assignedAgent?.name ?? 'Not Assigned';
                worksheet.getCell(`A${areaInfoRow}`).value = `Area: ${area.name} | Agent: ${agentName} | Total Amount: $${total.toFixed(2)}`;
                worksheet.getCell(`A${areaInfoRow}`).font = { bold: true };
            }

            const name = `payments-${this.safeFilename(area.name)}-${new Date().getTime()}`;
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${name}.xlsx`);
            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Error exporting payments by area:', error);
            res.status(500).json({ error: 'Failed to export payments by area' });
        }
    })

    exportUsers = asyncHandler(async (req, res) => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Subscribers');
            worksheet.columns = SUBSCRIBER_COLUMNS;
            this.fillHeaderRow(worksheet, SUBSCRIBER_COLUMNS);

            const subscribers = await Subscriber.find()
                .sort({ createdAt: -1 })
                .populate("plan")
                .populate({
                    path: "section",
                    populate: {
                        path: "tower",
                        populate: {
                            path: "area"
                        }
                    }
                });

            if (!subscribers || subscribers.length === 0) {
                worksheet.addRow(['No subscribers found']);
                worksheet.mergeCells('A2:F2');
                worksheet.getCell('A2').alignment = { horizontal: 'center' };
                worksheet.getCell('A2').font = { italic: true };
            } else {
                const mappedSubscribers = subscribers.map((subscriber, index) => ({
                    index: (index + 1),
                    name: subscriber.name || 'N/A',
                    phone: subscriber.phone || 'N/A',
                    plan: subscriber.plan?.name || 'No Plan',
                    area: subscriber?.section?.tower?.area?.name || 'N/A',
                    createdAt: this.formatDate(subscriber.createdAt),
                }));

                mappedSubscribers.forEach(subscriber => {
                    worksheet.addRow(subscriber);
                });

                const summaryRow = worksheet.rowCount + 1;
                worksheet.mergeCells(`A${summaryRow}:F${summaryRow}`);
                worksheet.getCell(`A${summaryRow}`).value = `Total Subscribers: ${mappedSubscribers.length} | Generated on: ${this.formatDate(new Date())}`;
                worksheet.getCell(`A${summaryRow}`).font = { italic: true };
            }

            const name = `subscribers-report-${new Date().getTime()}`;
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${name}.xlsx`);
            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Error exporting users:', error);
            res.status(500).json({ error: 'Failed to export users' });
        }
    })

    exportUsersByArea = asyncHandler(async (req, res, next) => {
        try {
            const id = req.params.id;
            const area = await Area.findById(id);

            if (!area) {
                return next(responseService.error(404, "This Area Does Not Exist", "NOT_FOUND"));
            }

            const towers = await Tower.find({ area: id });

            if (!towers || towers.length === 0) {
                const name = `subscribers-${this.safeFilename(area.name)}-${new Date().getTime()}`;
                return this.sendEmptyExcel(res, `No towers found in area: ${area.name}`, name, 'A1:F1');
            }

            const targetSections = towers.flatMap(tower => tower.sections || []);

            if (!targetSections || targetSections.length === 0) {
                const name = `subscribers-${this.safeFilename(area.name)}-${new Date().getTime()}`;
                return this.sendEmptyExcel(res, `No sections found in area: ${area.name}`, name, 'A1:F1');
            }

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Subscribers by Area');
            worksheet.columns = SUBSCRIBER_COLUMNS;
            this.fillHeaderRow(worksheet, SUBSCRIBER_COLUMNS);

            const subscribers = await Subscriber.find({
                section: { $in: targetSections }
            })
                .populate("plan")
                .sort({ createdAt: -1 });

            if (!subscribers || subscribers.length === 0) {
                worksheet.addRow([`No subscribers found in area: ${area.name}`]);
                worksheet.mergeCells('A2:F2');
                worksheet.getCell('A2').alignment = { horizontal: 'center' };
                worksheet.getCell('A2').font = { italic: true };
            } else {
                const mappedSubscribers = subscribers.map((subscriber, index) => ({
                    index: (index + 1),
                    name: subscriber.name || 'N/A',
                    phone: subscriber.phone || 'N/A',
                    plan: subscriber.plan?.name || 'No Plan',
                    area: area.name,
                    createdAt: this.formatDate(subscriber.createdAt),
                }));

                mappedSubscribers.forEach(subscriber => {
                    worksheet.addRow(subscriber);
                });

                const areaInfoRow = worksheet.rowCount + 1;
                worksheet.mergeCells(`A${areaInfoRow}:F${areaInfoRow}`);
                worksheet.getCell(`A${areaInfoRow}`).value = `Area: ${area.name} | Total Subscribers: ${mappedSubscribers.length} | Total Towers: ${towers.length} | Total Sections: ${targetSections.length}`;
                worksheet.getCell(`A${areaInfoRow}`).font = { bold: true };
            }

            const name = `subscribers-${this.safeFilename(area.name)}-${new Date().getTime()}`;
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${name}.xlsx`);
            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Error exporting users by area:', error);
            res.status(500).json({ error: 'Failed to export users by area' });
        }
    })
}

module.exports = new ExportController();