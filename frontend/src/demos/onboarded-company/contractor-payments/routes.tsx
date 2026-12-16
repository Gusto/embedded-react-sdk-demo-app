import { Route } from "react-router-dom";
import {
  CreateHistoricalPayment,
  CreatePayment,
  HistoricalPaymentSummary,
  InformationRequestsPage,
  PaymentHistory,
  PaymentStatement,
  PaymentSummary,
  PaymentsListPage,
} from "./pages/ContractorPayments";

export const ContractorPaymentsRoutes = (
  <Route path="contractor-payments">
    <Route index element={<PaymentsListPage />} />
    <Route path="new" element={<CreatePayment />} />
    <Route path="information-requests" element={<InformationRequestsPage />} />
    <Route path="historical">
      <Route path="new" element={<CreateHistoricalPayment />} />
      <Route path=":paymentGroupId/summary" element={<HistoricalPaymentSummary />} />
    </Route>
    <Route path=":paymentGroupId">
      <Route index element={<PaymentHistory />} />
      <Route path="summary" element={<PaymentSummary />} />
      <Route path="contractors/:contractorId" element={<PaymentStatement />} />
    </Route>
  </Route>
);
