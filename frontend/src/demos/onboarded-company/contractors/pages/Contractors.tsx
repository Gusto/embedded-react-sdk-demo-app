import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ContractorManagement,
  ContractorOnboarding,
  ContractorOnboardingStatus,
  componentEvents,
} from "@gusto/embedded-react-sdk";
import { COMPANY_ID } from "../../../../config";
import { createPersistedStore } from "../../../../shared/persistedStore";
import styles from "./Contractors.module.css";

// This demo composes the individual SDK contractor blocks behind react-router so
// each step owns a URL. For a turnkey integration, skip all of this and render
// <ContractorManagement.ContractorListFlow .../>, which runs the same steps inside
// one component.

type OnboardingContext = {
  selfOnboarding?: boolean;
  showNewHireReport?: boolean;
};

// Stand-in for your own state management or database. The address, payment
// method, new hire report, and submit steps branch on choices the SDK hands us in
// the Profile step's event payload, so we stash them per-contractor here and read
// them back when those steps mount. Backed by localStorage just so the demo
// survives a refresh.
const onboardingStore = createPersistedStore<OnboardingContext>(
  "gusto-demo-contractor-onboarding:",
);

// The new hire report only belongs to the contractor's initial onboarding pass.
// A missing status means the contractor was just created.
const INITIAL_ONBOARDING_STATUSES: ReadonlySet<string> = new Set([
  ContractorOnboardingStatus.ADMIN_ONBOARDING_INCOMPLETE,
  ContractorOnboardingStatus.SELF_ONBOARDING_NOT_INVITED,
]);

type ProfileDonePayload = {
  contractorId: string;
  onboardingStatus?: string;
  selfOnboarding: boolean;
};

function BackToContractors({ children }: { children: ReactNode }) {
  return (
    <>
      <Link to="/contractors" className={styles.backLink}>
        <span aria-hidden="true">&larr;</span>Back to contractors
      </Link>
      {children}
    </>
  );
}

export function ContractorListPage() {
  const navigate = useNavigate();
  return (
    <ContractorManagement.ContractorList
      companyId={COMPANY_ID}
      onEvent={(type, payload) => {
        switch (type) {
          case componentEvents.CONTRACTOR_CREATE:
            navigate("/contractors/new");
            break;
          case componentEvents.CONTRACTOR_VIEW: {
            const { contractorId } = payload as { contractorId: string };
            navigate(`/contractors/${contractorId}/details`);
            break;
          }
          case componentEvents.CONTRACTOR_UPDATE: {
            const { contractorId } = payload as { contractorId: string };
            navigate(`/contractors/${contractorId}/onboarding/profile`);
            break;
          }
          case componentEvents.CONTRACTOR_DISMISS: {
            const { contractorId } = payload as { contractorId: string };
            navigate(`/contractors/${contractorId}/dismiss`);
            break;
          }
          case componentEvents.CONTRACTOR_REHIRE: {
            const { contractorId } = payload as { contractorId: string };
            navigate(`/contractors/${contractorId}/rehire`);
            break;
          }
        }
      }}
    />
  );
}

function navigateAfterProfile(
  navigate: ReturnType<typeof useNavigate>,
  { contractorId, onboardingStatus, selfOnboarding }: ProfileDonePayload,
) {
  const showNewHireReport =
    !onboardingStatus || INITIAL_ONBOARDING_STATUSES.has(onboardingStatus);
  onboardingStore.save(contractorId, { selfOnboarding, showNewHireReport });
  const base = `/contractors/${contractorId}/onboarding`;
  if (!selfOnboarding) {
    navigate(`${base}/address`);
  } else {
    navigate(showNewHireReport ? `${base}/new-hire-report` : `${base}/submit`);
  }
}

// Profile runs before the contractor exists. The SDK creates the contractor on
// submit and returns the new uuid in the payload.
export function ProfileCreate() {
  const navigate = useNavigate();
  return (
    <BackToContractors>
      <ContractorOnboarding.ContractorProfile
        companyId={COMPANY_ID}
        isAdmin
        onEvent={(type, payload) => {
          if (type === componentEvents.CONTRACTOR_PROFILE_DONE) {
            navigateAfterProfile(navigate, payload as ProfileDonePayload);
          }
        }}
      />
    </BackToContractors>
  );
}

export function ProfileEdit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <BackToContractors>
      <ContractorOnboarding.ContractorProfile
        companyId={COMPANY_ID}
        contractorId={contractorId}
        isAdmin
        onEvent={(type, payload) => {
          if (type === componentEvents.CONTRACTOR_PROFILE_DONE) {
            navigateAfterProfile(navigate, payload as ProfileDonePayload);
          }
        }}
      />
    </BackToContractors>
  );
}

export function Address() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <BackToContractors>
      <ContractorOnboarding.Address
        contractorId={contractorId!}
        onEvent={(type) => {
          if (type === componentEvents.CONTRACTOR_ADDRESS_DONE) {
            navigate(`/contractors/${contractorId}/onboarding/payment-method`);
          }
        }}
      />
    </BackToContractors>
  );
}

export function PaymentMethod() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  const { showNewHireReport = true } = onboardingStore.load(contractorId!) ?? {};
  return (
    <BackToContractors>
      <ContractorOnboarding.PaymentMethod
        contractorId={contractorId!}
        onEvent={(type) => {
          if (type === componentEvents.CONTRACTOR_PAYMENT_METHOD_DONE) {
            navigate(
              `/contractors/${contractorId}/onboarding/${
                showNewHireReport ? "new-hire-report" : "submit"
              }`,
            );
          }
        }}
      />
    </BackToContractors>
  );
}

export function NewHireReport() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  const { selfOnboarding } = onboardingStore.load(contractorId!) ?? {};
  return (
    <BackToContractors>
      <ContractorOnboarding.NewHireReport
        contractorId={contractorId!}
        selfOnboarding={selfOnboarding}
        onEvent={(type) => {
          if (type === componentEvents.CONTRACTOR_NEW_HIRE_REPORT_DONE) {
            navigate(`/contractors/${contractorId}/onboarding/submit`);
          }
        }}
      />
    </BackToContractors>
  );
}

export function Submit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  const { selfOnboarding } = onboardingStore.load(contractorId!) ?? {};
  return (
    <BackToContractors>
      <ContractorOnboarding.ContractorSubmit
        contractorId={contractorId!}
        selfOnboarding={selfOnboarding}
        onEvent={(type, payload) => {
          if (type !== componentEvents.CONTRACTOR_SUBMIT_DONE) return;
          // On the admin path the SDK fires submit/done twice: once right after
          // the mutation (no onboardingStatus) and again from the "Done" button on
          // the confirmation screen it renders next. Only the second one should
          // leave, or the admin never sees the confirmation.
          const { onboardingStatus } = (payload ?? {}) as {
            onboardingStatus?: string;
          };
          if (selfOnboarding || onboardingStatus !== undefined) {
            onboardingStore.clear(contractorId!);
            navigate("/contractors");
          }
        }}
      />
    </BackToContractors>
  );
}

export function Dismiss() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <BackToContractors>
      <ContractorManagement.Dismissal
        contractorId={contractorId!}
        onEvent={(type) => {
          if (
            type === componentEvents.CONTRACTOR_DISMISSAL_SCHEDULED ||
            type === componentEvents.CANCEL
          ) {
            navigate("/contractors");
          }
        }}
      />
    </BackToContractors>
  );
}

export function Rehire() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <BackToContractors>
      <ContractorManagement.Rehire
        contractorId={contractorId!}
        onEvent={(type) => {
          if (
            type === componentEvents.CONTRACTOR_REHIRE_SCHEDULED ||
            type === componentEvents.CANCEL
          ) {
            navigate("/contractors");
          }
        }}
      />
    </BackToContractors>
  );
}

const DASHBOARD_TABS = [
  "details",
  "pay",
  "documents",
] as const satisfies readonly ContractorManagement.DashboardTab[];

function parseDashboardTab(
  value: string | undefined,
): ContractorManagement.DashboardTab {
  return DASHBOARD_TABS.find((tab) => tab === value) ?? "details";
}

// Dashboard renders the tabbed cards (profile, address, payment method,
// compensation, recent payments, documents). We control `selectedTab` from the
// URL so each tab is linkable, and swap a card for its edit form on the card's
// *Requested event. The Recent payments card's paymentSelected is left
// unhandled: its payload has no payment group id, so the routable
// <ContractorManagement.PaymentStatement> can't render it. Use
// <ContractorManagement.DashboardFlow> if you need that statement view.
export function Dashboard() {
  const { contractorId, tab } = useParams<"contractorId" | "tab">();
  const navigate = useNavigate();
  const base = `/contractors/${contractorId}`;
  return (
    <BackToContractors>
      <ContractorManagement.Dashboard
        contractorId={contractorId!}
        selectedTab={parseDashboardTab(tab)}
        onEvent={(type, payload) => {
          switch (type) {
            case componentEvents.CONTRACTOR_DASHBOARD_TAB_CHANGE: {
              const { tab: next } = payload as {
                tab: ContractorManagement.DashboardTab;
              };
              navigate(`${base}/${next}`);
              break;
            }
            case componentEvents.CONTRACTOR_MANAGEMENT_PROFILE_EDIT_REQUESTED:
              navigate(`${base}/profile/edit`);
              break;
            case componentEvents.CONTRACTOR_MANAGEMENT_ADDRESS_EDIT_REQUESTED:
              navigate(`${base}/address/edit`);
              break;
            case componentEvents.CONTRACTOR_MANAGEMENT_PAYMENT_METHOD_CARD_ADD_REQUESTED:
            case componentEvents.CONTRACTOR_MANAGEMENT_PAYMENT_METHOD_CARD_EDIT_REQUESTED:
              navigate(`${base}/payment-method/edit`);
              break;
            case componentEvents.CONTRACTOR_MANAGEMENT_COMPENSATION_EDIT_REQUESTED:
              navigate(`${base}/compensation/edit`);
              break;
          }
        }}
      />
    </BackToContractors>
  );
}

export function ManageProfileEdit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.ProfileEditForm
      contractorId={contractorId!}
      onEvent={(type) => {
        if (
          type === componentEvents.CONTRACTOR_MANAGEMENT_PROFILE_UPDATED ||
          type === componentEvents.CONTRACTOR_MANAGEMENT_PROFILE_EDIT_CANCELLED
        ) {
          navigate(`/contractors/${contractorId}/details`);
        }
      }}
    />
  );
}

export function ManageAddressEdit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.AddressEditForm
      contractorId={contractorId!}
      onEvent={(type) => {
        if (
          type === componentEvents.CONTRACTOR_MANAGEMENT_ADDRESS_UPDATED ||
          type === componentEvents.CONTRACTOR_MANAGEMENT_ADDRESS_EDIT_CANCELLED
        ) {
          navigate(`/contractors/${contractorId}/details`);
        }
      }}
    />
  );
}

export function ManagePaymentMethodEdit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.PaymentMethodEditForm
      contractorId={contractorId!}
      onEvent={(type) => {
        if (
          type === componentEvents.CONTRACTOR_MANAGEMENT_PAYMENT_METHOD_BANK_FORM_SUBMITTED ||
          type === componentEvents.CONTRACTOR_MANAGEMENT_PAYMENT_METHOD_BANK_FORM_CANCELLED
        ) {
          navigate(`/contractors/${contractorId}/pay`);
        }
      }}
    />
  );
}

export function ManageCompensationEdit() {
  const { contractorId } = useParams<"contractorId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.CompensationEditForm
      contractorId={contractorId!}
      onEvent={(type) => {
        if (
          type === componentEvents.CONTRACTOR_MANAGEMENT_COMPENSATION_UPDATED ||
          type === componentEvents.CONTRACTOR_MANAGEMENT_COMPENSATION_EDIT_CANCELLED
        ) {
          navigate(`/contractors/${contractorId}/pay`);
        }
      }}
    />
  );
}
