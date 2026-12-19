// שבוע הזהירות בדרכים: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/road-safety";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["road-safety"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
