import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CompanyManagement, componentEvents } from "@gusto/embedded-react-sdk";
import { COMPANY_ID } from "../../../../config";
import styles from "./CompanySettings.module.css";

// This demo composes the individual SDK company-management blocks behind
// react-router so each step owns a URL. For a turnkey integration, skip all of
// this and render <CompanyManagement.DashboardFlow .../>, which runs the same
// steps inside one component.

const DASHBOARD_TABS = [
  "companyDetails",
  "pay",
  "taxes",
  "documents",
] as const satisfies readonly CompanyManagement.DashboardTab[];

function parseDashboardTab(
  value: string | undefined,
): CompanyManagement.DashboardTab {
  return DASHBOARD_TABS.find((tab) => tab === value) ?? "companyDetails";
}

// The multi-record spokes (locations, bank account, pay schedules, state taxes,
// company forms) are hubs with their own internal screens and no completion
// event, so this link is the only way back to the cards. Don't leave on their
// CANCEL events: those fire when an inner form is cancelled, and the spoke
// already returns to its own list.
function BackToSettings({
  tab,
  children,
}: {
  tab: CompanyManagement.DashboardTab;
  children: ReactNode;
}) {
  return (
    <>
      <Link to={`/company-settings/${tab}`} className={styles.backLink}>
        <span aria-hidden="true">&larr;</span>Back to company settings
      </Link>
      {children}
    </>
  );
}

export function Dashboard() {
  const { tab } = useParams<"tab">();
  const navigate = useNavigate();
  const base = "/company-settings";
  return (
    <CompanyManagement.Dashboard
      companyId={COMPANY_ID}
      selectedTab={parseDashboardTab(tab)}
      onEvent={(type, payload) => {
        switch (type) {
          case componentEvents.COMPANY_DASHBOARD_TAB_CHANGE: {
            const { tab: next } = payload as {
              tab: CompanyManagement.DashboardTab;
            };
            navigate(`${base}/${next}`);
            break;
          }
          case componentEvents.COMPANY_MANAGEMENT_INDUSTRY_EDIT_REQUESTED:
            navigate(`${base}/industry/edit`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_LOCATIONS_EDIT_REQUESTED:
            navigate(`${base}/locations`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_LOCATIONS_ADD_REQUESTED:
            navigate(`${base}/locations/add`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_PAY_SCHEDULE_EDIT_REQUESTED:
            navigate(`${base}/pay-schedules`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_BANK_ACCOUNT_EDIT_REQUESTED:
            navigate(`${base}/bank-account`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_FEDERAL_TAXES_EDIT_REQUESTED:
            navigate(`${base}/federal-taxes/edit`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_STATE_TAXES_EDIT_REQUESTED:
            navigate(`${base}/state-taxes`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_STATE_TAXES_STATE_EDIT_REQUESTED: {
            const { state } = payload as { state: string };
            navigate(`${base}/state-taxes/${state}/edit`);
            break;
          }
          case componentEvents.COMPANY_MANAGEMENT_STATE_TAXES_RATES_REQUESTED: {
            const { state } = payload as { state: string };
            navigate(`${base}/state-taxes/${state}/rates`);
            break;
          }
          case componentEvents.COMPANY_MANAGEMENT_TAX_PAYMENTS_EDIT_REQUESTED:
            navigate(`${base}/tax-payments`);
            break;
          case componentEvents.COMPANY_MANAGEMENT_SIGNATORY_EDIT_REQUESTED: {
            const { signatoryId } = payload as { signatoryId?: string };
            navigate(
              signatoryId
                ? `${base}/signatory/${signatoryId}/edit`
                : `${base}/signatory/new`,
            );
            break;
          }
          case componentEvents.COMPANY_MANAGEMENT_COMPANY_FORMS_EDIT_REQUESTED:
            navigate(`${base}/company-forms`);
            break;
        }
      }}
    />
  );
}

export function IndustryEdit() {
  const navigate = useNavigate();
  return (
    <BackToSettings tab="companyDetails">
      <CompanyManagement.IndustryEditForm
        companyId={COMPANY_ID}
        onEvent={(type) => {
          if (type === componentEvents.COMPANY_MANAGEMENT_INDUSTRY_UPDATED) {
            navigate("/company-settings/companyDetails");
          }
        }}
      />
    </BackToSettings>
  );
}

export function Locations() {
  return (
    <BackToSettings tab="companyDetails">
      <CompanyManagement.LocationsFlow companyId={COMPANY_ID} onEvent={() => {}} />
    </BackToSettings>
  );
}

export function LocationAdd() {
  const navigate = useNavigate();
  return (
    <BackToSettings tab="companyDetails">
      <CompanyManagement.LocationAddForm
        companyId={COMPANY_ID}
        onEvent={(type) => {
          if (type === componentEvents.COMPANY_MANAGEMENT_LOCATIONS_UPDATED) {
            navigate("/company-settings/companyDetails");
          }
        }}
      />
    </BackToSettings>
  );
}

export function PaySchedules() {
  return (
    <BackToSettings tab="pay">
      <CompanyManagement.PayScheduleFlow companyId={COMPANY_ID} onEvent={() => {}} />
    </BackToSettings>
  );
}

export function BankAccount() {
  return (
    <BackToSettings tab="pay">
      <CompanyManagement.BankAccountFlow companyId={COMPANY_ID} onEvent={() => {}} />
    </BackToSettings>
  );
}

export function FederalTaxesEdit() {
  const navigate = useNavigate();
  return (
    <BackToSettings tab="taxes">
      <CompanyManagement.FederalTaxesEditForm
        companyId={COMPANY_ID}
        onEvent={(type) => {
          if (type === componentEvents.COMPANY_MANAGEMENT_FEDERAL_TAXES_UPDATED) {
            navigate("/company-settings/taxes");
          }
        }}
      />
    </BackToSettings>
  );
}

export function StateTaxes() {
  return (
    <BackToSettings tab="taxes">
      <CompanyManagement.StateTaxesFlow companyId={COMPANY_ID} onEvent={() => {}} />
    </BackToSettings>
  );
}

export function StateTaxesEdit() {
  const { state } = useParams<"state">();
  const navigate = useNavigate();
  return (
    <BackToSettings tab="taxes">
      <CompanyManagement.StateTaxesEditForm
        companyId={COMPANY_ID}
        state={state!}
        onEvent={(type) => {
          if (type === componentEvents.COMPANY_MANAGEMENT_STATE_TAXES_UPDATED) {
            navigate("/company-settings/taxes");
          }
        }}
      />
    </BackToSettings>
  );
}

export function StateTaxRates() {
  const { state } = useParams<"state">();
  return (
    <BackToSettings tab="taxes">
      <CompanyManagement.TaxRateManagement
        companyId={COMPANY_ID}
        state={state!}
        hideBackButton
        onEvent={() => {}}
      />
    </BackToSettings>
  );
}

export function TaxPaymentsList() {
  const navigate = useNavigate();
  return (
    <BackToSettings tab="taxes">
      <CompanyManagement.TaxPaymentsList
        companyId={COMPANY_ID}
        onEvent={(type, payload) => {
          if (type === componentEvents.TAX_PAYMENT_VIEW) {
            const { taxPaymentId } = payload as { taxPaymentId: string };
            navigate(`/company-settings/tax-payments/${taxPaymentId}`);
          }
        }}
      />
    </BackToSettings>
  );
}

export function TaxPaymentDetail() {
  const { taxPaymentId } = useParams<"taxPaymentId">();
  const navigate = useNavigate();
  return (
    <CompanyManagement.TaxPaymentDetail
      companyId={COMPANY_ID}
      taxPaymentId={taxPaymentId!}
      onEvent={(type) => {
        if (type === componentEvents.TAX_PAYMENT_BACK) {
          navigate("/company-settings/tax-payments");
        }
      }}
    />
  );
}

// Pass the current signatoryId when one exists: without it the form treats the
// submit as a fresh assignment and replaces the existing signatory.
export function SignatoryEdit() {
  const { signatoryId } = useParams<"signatoryId">();
  const navigate = useNavigate();
  return (
    <BackToSettings tab="documents">
      <CompanyManagement.SignatoryEditForm
        companyId={COMPANY_ID}
        signatoryId={signatoryId}
        onEvent={(type) => {
          if (type === componentEvents.COMPANY_MANAGEMENT_SIGNATORY_UPDATED) {
            navigate("/company-settings/documents");
          }
        }}
      />
    </BackToSettings>
  );
}

// Without viewerSignatoryId the forms screen is review-only. Pass the signatory
// id of the user actually signed in to your app to enable signing; don't infer
// it from the company's saved signatory, or anyone viewing this page could sign
// the company's tax forms.
export function CompanyForms() {
  return (
    <BackToSettings tab="documents">
      <CompanyManagement.CompanyFormsFlow companyId={COMPANY_ID} onEvent={() => {}} />
    </BackToSettings>
  );
}
