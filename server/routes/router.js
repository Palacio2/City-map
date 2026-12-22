import express from "express";
import * as dbController from "../controllers/dbController.js";
import * as parserController from "../controllers/parserController.js";
import { triggerDeploy } from "../controllers/deployController.js";
import { requireAuth, requireTab, requireSuperAdminAccess } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);
// Large bodies (GeoJSON, POIs) are only buffered for verified admins.
router.use(express.json({ limit: '50mb' }));

router.post("/db/save-results", requireTab('manual.save'), dbController.saveResults);

router.get("/status", requireTab('parser'), parserController.getStatus);
router.get("/current-log", requireTab('parser'), parserController.getCurrentLog);
router.get("/download-log", requireTab('parser'), parserController.downloadLog);
router.get("/pbf-files", requireTab('parser'), parserController.getPbfFiles);
router.get("/pending-results", requireTab('parser'), parserController.getPendingResults);
router.delete("/pending-results", requireTab('parser.run_offline'), parserController.deletePendingResults);
router.post("/update-pending", requireTab('parser.run_offline'), parserController.updatePendingResults);
router.post("/find-districts", requireTab('parser.scan_osm'), parserController.findDistricts);
router.post("/run-osm-parser", requireTab('parser.run_offline'), parserController.runOsmParser);

router.post("/deploy", requireSuperAdminAccess, triggerDeploy);

export default router;
