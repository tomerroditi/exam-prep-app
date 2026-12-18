// יום הזיכרון ליצחק רבין: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/rabin-day";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["rabin-day"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
