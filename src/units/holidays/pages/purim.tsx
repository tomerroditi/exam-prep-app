// פורים — נהפוך הוא: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/purim";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["purim"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
