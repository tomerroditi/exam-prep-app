// ט״ו בשבט — ראש השנה לאילנות: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/tu-bishvat";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["tu-bishvat"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
