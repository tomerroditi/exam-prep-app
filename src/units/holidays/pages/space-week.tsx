// שבוע החלל הישראלי — ממריאים לדעת: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/space-week";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["space-week"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
