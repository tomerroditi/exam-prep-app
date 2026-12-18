// יום השפה העברית — עברית בכל החושים: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/hebrew-day";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["hebrew-day"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
