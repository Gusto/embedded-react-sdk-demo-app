import { Navigate, Route } from "react-router-dom";
import {
  BankAccount,
  CompanyForms,
  Dashboard,
  FederalTaxesEdit,
  IndustryEdit,
  LocationAdd,
  Locations,
  PaySchedules,
  SignatoryEdit,
  StateTaxRates,
  StateTaxes,
  StateTaxesEdit,
  TaxPaymentDetail,
  TaxPaymentsList,
} from "./pages/CompanySettings";

export const CompanySettingsRoutes = (
  <Route path="company-settings">
    <Route index element={<Navigate to="companyDetails" replace />} />
    <Route path=":tab" element={<Dashboard />} />
    <Route path="industry/edit" element={<IndustryEdit />} />
    <Route path="locations" element={<Locations />} />
    <Route path="locations/add" element={<LocationAdd />} />
    <Route path="pay-schedules" element={<PaySchedules />} />
    <Route path="bank-account" element={<BankAccount />} />
    <Route path="federal-taxes/edit" element={<FederalTaxesEdit />} />
    <Route path="state-taxes" element={<StateTaxes />} />
    <Route path="state-taxes/:state/edit" element={<StateTaxesEdit />} />
    <Route path="state-taxes/:state/rates" element={<StateTaxRates />} />
    <Route path="tax-payments" element={<TaxPaymentsList />} />
    <Route path="tax-payments/:taxPaymentId" element={<TaxPaymentDetail />} />
    <Route path="signatory/new" element={<SignatoryEdit />} />
    <Route path="signatory/:signatoryId/edit" element={<SignatoryEdit />} />
    <Route path="company-forms" element={<CompanyForms />} />
  </Route>
);
