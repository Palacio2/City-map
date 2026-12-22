import { saveDistrictResults } from '../services/districtResults.js';

export const saveResults = async (req, res, next) => {
    try {
        await saveDistrictResults({ access: req.adminAccess, userId: req.user.id }, req.body.resultsArray);
        res.json({ success: true });
    } catch (e) {
        console.error('[DB SAVE ERROR]', e.message);
        next(e);
    }
};
