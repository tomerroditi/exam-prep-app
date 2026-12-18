// יום הכיפורים: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/yom-kippur";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["yom-kippur"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
