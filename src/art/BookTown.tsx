import { BookBuilding } from "./BookBuilding";
import openBook from "./open-book.svg";

/** The scene under the balloons: an open book on the clouds with three buildings on it. Decorative. */
export function BookTown() {
  return (
    <div className="book-town" aria-hidden="true">
      <div className="book-town-row">
        <BookBuilding />
        <BookBuilding />
        <BookBuilding />
      </div>
      <img src={openBook} alt="" width={410} height={150} />
    </div>
  );
}
