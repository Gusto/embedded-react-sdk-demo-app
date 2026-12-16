import { useNavigate, useParams } from "react-router-dom";
import { Payroll, componentEvents } from "@gusto/embedded-react-sdk";
import { COMPANY_ID } from "../../../../config";

// This demo composes the individual SDK payroll blocks behind react-router so each
// step owns a URL. For a turnkey integration, skip all of this and render
// <Payroll.PayrollFlow .../>, which runs the same steps inside one component.
export function PayrollLanding() {
  const navigate = useNavigate();
  return (
    <Payroll.PayrollLanding
      companyId={COMPANY_ID}
      onEvent={(type, payload) => {
        switch (type) {
          case componentEvents.RUN_PAYROLL_SELECTED: {
            const { payrollUuid } = payload as { payrollUuid: string };
            navigate(`/run-payroll/${payrollUuid}/configuration`);
            break;
          }
          case componentEvents.REVIEW_PAYROLL: {
            const { payrollUuid } = payload as { payrollUuid: string };
            navigate(`/run-payroll/${payrollUuid}/overview`);
            break;
          }
          // Transition payrolls (created by the API after a pay schedule change)
          // need their settings confirmed before the normal configuration step.
          case componentEvents.RUN_TRANSITION_PAYROLL:
          case componentEvents.TRANSITION_PAYROLL_SELECTED: {
            const { payrollUuid } = payload as { payrollUuid?: string };
            if (payrollUuid) navigate(`/run-payroll/${payrollUuid}/transition`);
            break;
          }
          case componentEvents.RUN_OFF_CYCLE_PAYROLL:
            navigate("/run-payroll/off-cycle");
            break;
          case componentEvents.RUN_PAYROLL_BLOCKERS_VIEW_ALL:
            navigate("/run-payroll/blockers");
            break;
        }
      }}
    />
  );
}

export function OffCycleCreate() {
  const navigate = useNavigate();
  return (
    <Payroll.OffCycleCreation
      companyId={COMPANY_ID}
      onEvent={(type, payload) => {
        if (type === componentEvents.OFF_CYCLE_CREATED) {
          const { payrollUuid } = payload as { payrollUuid: string };
          navigate(`/run-payroll/${payrollUuid}/configuration`);
        }
      }}
    />
  );
}

export function TransitionConfiguration() {
  const { payrollId } = useParams<"payrollId">();
  const navigate = useNavigate();
  return (
    <Payroll.TransitionConfiguration
      companyId={COMPANY_ID}
      payrollId={payrollId!}
      onEvent={(type) => {
        if (type === componentEvents.TRANSITION_CONFIGURED) {
          navigate(`/run-payroll/${payrollId}/configuration`);
        }
      }}
    />
  );
}

export function Configuration() {
  const { payrollId } = useParams<"payrollId">();
  const navigate = useNavigate();
  return (
    <Payroll.PayrollConfiguration
      companyId={COMPANY_ID}
      payrollId={payrollId!}
      onEvent={(type, payload) => {
        switch (type) {
          case componentEvents.RUN_PAYROLL_CALCULATED:
            navigate(`/run-payroll/${payrollId}/overview`);
            break;
          case componentEvents.RUN_PAYROLL_EMPLOYEE_EDIT: {
            const { employeeId } = payload as { employeeId: string };
            navigate(`/run-payroll/${payrollId}/edit-employee/${employeeId}`);
            break;
          }
          case componentEvents.RUN_PAYROLL_BLOCKERS_VIEW_ALL:
            navigate("/run-payroll/blockers");
            break;
        }
      }}
    />
  );
}

export function Overview() {
  const { payrollId } = useParams<"payrollId">();
  const navigate = useNavigate();
  return (
    <Payroll.PayrollOverview
      companyId={COMPANY_ID}
      payrollId={payrollId!}
      onEvent={(type) => {
        switch (type) {
          case componentEvents.RUN_PAYROLL_RECEIPT_GET:
            navigate(`/run-payroll/${payrollId}/receipts`);
            break;
          case componentEvents.RUN_PAYROLL_EDIT:
            navigate(`/run-payroll/${payrollId}/configuration`);
            break;
          case componentEvents.RUN_PAYROLL_CANCELLED:
            navigate("/run-payroll");
            break;
        }
      }}
    />
  );
}

export function EditEmployee() {
  const { payrollId, employeeId } = useParams<"payrollId" | "employeeId">();
  const navigate = useNavigate();
  return (
    <Payroll.PayrollEditEmployee
      companyId={COMPANY_ID}
      payrollId={payrollId!}
      employeeId={employeeId!}
      onEvent={(type) => {
        if (
          type === componentEvents.RUN_PAYROLL_EMPLOYEE_SAVED ||
          type === componentEvents.RUN_PAYROLL_EMPLOYEE_CANCELLED
        ) {
          navigate(`/run-payroll/${payrollId}/configuration`);
        }
      }}
    />
  );
}

export function Receipts() {
  const { payrollId } = useParams<"payrollId">();
  return <Payroll.PayrollReceipts payrollId={payrollId!} onEvent={() => {}} />;
}

export function Blockers() {
  return <Payroll.PayrollBlockerList companyId={COMPANY_ID} onEvent={() => {}} />;
}
