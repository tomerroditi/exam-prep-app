// יום המשפחה — כולם ביחד: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/family-day";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["family-day"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
