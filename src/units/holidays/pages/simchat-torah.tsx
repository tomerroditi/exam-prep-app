// שמחת תורה: its screens, loaded only when the unit is opened.
import { CONTENT } from "../../../content/holidays/simchat-torah";
import { holidayScreens } from "../../kit/holiday/HolidayPages";
import { HOLIDAY_STRINGS } from "../catalogue";

const screens = holidayScreens(CONTENT, HOLIDAY_STRINGS["simchat-torah"]);
export default screens.Pages;
export const ClassProgress = screens.ClassProgress;
