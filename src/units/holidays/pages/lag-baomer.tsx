// ל״ג בעומר: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/lag-baomer";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["lag-baomer"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
