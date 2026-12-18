const express = require("express");
const router = express.Router();

const { generateExcelReport } = require("../controllers/reportController");
const protect = require("../middleware/authMiddleware");

// EXCEL REPORT ROUTE - AUTHENTICATED
router.get("/excel", protect, generateExcelReport);

module.exports = router;