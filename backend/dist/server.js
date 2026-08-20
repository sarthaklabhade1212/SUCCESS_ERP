"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const api_js_1 = __importDefault(require("./routes/api.js"));
const db_js_1 = require("./config/db.js");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Enable CORS for frontend Vite dev server
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Initialize Database Schema
(0, db_js_1.initDatabase)();
// Register API Routes
app.use('/api', api_js_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', academy: 'Success Career Academy, Yeola', time: new Date() });
});
app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Success Career Academy ERP API Server running on port ${PORT}`);
    console.log(`📍 Location: Yeola, Maharashtra`);
    console.log(`=======================================================`);
});
