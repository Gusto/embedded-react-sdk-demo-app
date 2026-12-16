import { Navigate, Route } from "react-router-dom";
import {
  Address,
  ContractorListPage,
  Dashboard,
  Dismiss,
  ManageAddressEdit,
  ManageCompensationEdit,
  ManagePaymentMethodEdit,
  ManageProfileEdit,
  NewHireReport,
  PaymentMethod,
  ProfileCreate,
  ProfileEdit,
  Rehire,
  Submit,
} from "./pages/Contractors";

export const ContractorsRoutes = (
  <Route path="contractors">
    <Route index element={<ContractorListPage />} />
    <Route path="new" element={<ProfileCreate />} />
    <Route path=":contractorId">
      <Route index element={<Navigate to="details" replace />} />
      <Route path=":tab" element={<Dashboard />} />
      <Route path="profile/edit" element={<ManageProfileEdit />} />
      <Route path="address/edit" element={<ManageAddressEdit />} />
      <Route path="payment-method/edit" element={<ManagePaymentMethodEdit />} />
      <Route path="compensation/edit" element={<ManageCompensationEdit />} />
      <Route path="dismiss" element={<Dismiss />} />
      <Route path="rehire" element={<Rehire />} />
      <Route path="onboarding">
        <Route path="profile" element={<ProfileEdit />} />
        <Route path="address" element={<Address />} />
        <Route path="payment-method" element={<PaymentMethod />} />
        <Route path="new-hire-report" element={<NewHireReport />} />
        <Route path="submit" element={<Submit />} />
      </Route>
    </Route>
  </Route>
);
