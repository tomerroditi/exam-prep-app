// יום בן־גוריון: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/ben-gurion-day";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["ben-gurion-day"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
