import "@fontsource/varela-round/hebrew-400.css";
import "@fontsource/varela-round/latin-400.css";
import { Navigate, Route, Routes } from "react-router";
import { Content } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE } from "../../../content/tnufa/meta";
import type { UnitPagesProps } from "../../types";
import { BankProvider } from "../context";
import AnswerSheet from "./AnswerSheet";
import BankHome from "./BankHome";
import Booklet from "./Booklet";
import { ExamPage, SimPage } from "./ExamPage";
import Plan from "./Plan";

/** The exam bank's screens, mounted by the app shell under `base`, in the author's look. */
export default function BankPages({ session, base }: UnitPagesProps) {
  return (
    <BankProvider session={session} base={base}>
      <Content className="b5" locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
        <Routes>
          <Route index element={<BankHome />} />
          <Route path="mivhan/:n" element={<ExamPage />} />
          <Route path="choveret/:n" element={<Booklet />} />
          <Route path="simulatsia" element={<SimPage />} />
          <Route path="tochnit" element={<Plan />} />
          <Route path="mifteh/:n" element={<AnswerSheet />} />
          <Route path="*" element={<Navigate to={base} replace />} />
        </Routes>
      </Content>
    </BankProvider>
  );
}
