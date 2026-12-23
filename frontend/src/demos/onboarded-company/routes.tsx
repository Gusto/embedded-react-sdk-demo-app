import { Route } from "react-router-dom";
import { AppShell } from "./components/AppShell/AppShell";
import { CompanySettingsRoutes } from "./company-settings/routes";
import { ContractorPaymentsRoutes } from "./contractor-payments/routes";
import { ContractorsRoutes } from "./contractors/routes";
import { ManageEmployeesRoutes } from "./manage-employees/routes";
import { RunPayrollRoutes } from "./run-payroll/routes";
import { TerminationsRoutes } from "./terminations/routes";
import { TimeOffRoutes } from "./time-off/routes";

export const OnboardedCompanyRoutes = (
  <Route element={<AppShell />}>
    {RunPayrollRoutes}
    {ContractorPaymentsRoutes}
    {ManageEmployeesRoutes}
    {ContractorsRoutes}
    {TerminationsRoutes}
    {TimeOffRoutes}
    {CompanySettingsRoutes}
  </Route>
);
