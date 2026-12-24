// יום הזיכרון לחללי מערכות ישראל: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/memorial-day";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["memorial-day"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
