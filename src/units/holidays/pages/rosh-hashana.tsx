// ראש השנה: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/rosh-hashana";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["rosh-hashana"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
