import type { ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ContractorManagement,
  InformationRequests,
  componentEvents,
} from "@gusto/embedded-react-sdk";
import { COMPANY_ID } from "../../../../config";
import styles from "./ContractorPayments.module.css";

// This demo composes the individual SDK contractor payment blocks behind
// react-router so each step owns a URL. For a turnkey integration, skip all of
// this and render <ContractorManagement.PaymentFlow .../>, which runs the same
// steps inside one component.

function BackToPayments({ children }: { children: ReactNode }) {
  return (
    <>
      <Link to="/contractor-payments" className={styles.backLink}>
        <span aria-hidden="true">&larr;</span>Back to contractor payments
      </Link>
      {children}
    </>
  );
}

export function PaymentsListPage() {
  const navigate = useNavigate();
  return (
    <ContractorManagement.PaymentsList
      companyId={COMPANY_ID}
      onEvent={(type, payload) => {
        switch (type) {
          case componentEvents.CONTRACTOR_PAYMENT_CREATE:
            navigate("/contractor-payments/new");
            break;
          case componentEvents.CONTRACTOR_HISTORICAL_PAYMENT_CREATE:
            navigate("/contractor-payments/historical/new");
            break;
          case componentEvents.CONTRACTOR_PAYMENT_VIEW: {
            const { paymentId } = payload as { paymentId: string };
            navigate(`/contractor-payments/${paymentId}`);
            break;
          }
          case componentEvents.CONTRACTOR_PAYMENT_RFI_RESPOND:
            navigate("/contractor-payments/information-requests");
            break;
        }
      }}
    />
  );
}

// CreatePayment runs its own edit -> preview steps internally and only hands
// control back once the payment group is submitted.
export function CreatePayment() {
  const navigate = useNavigate();
  return (
    <BackToPayments>
      <ContractorManagement.CreatePayment
        companyId={COMPANY_ID}
        onEvent={(type, payload) => {
          switch (type) {
            case componentEvents.CONTRACTOR_PAYMENT_CREATED: {
              const { uuid } = payload as { uuid: string };
              navigate(`/contractor-payments/${uuid}/summary`);
              break;
            }
            case componentEvents.CONTRACTOR_PAYMENT_RFI_RESPOND:
              navigate("/contractor-payments/information-requests");
              break;
          }
        }}
      />
    </BackToPayments>
  );
}

export function PaymentSummary() {
  const { paymentGroupId } = useParams<"paymentGroupId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.PaymentSummary
      companyId={COMPANY_ID}
      paymentGroupId={paymentGroupId!}
      onEvent={(type) => {
        if (type === componentEvents.CONTRACTOR_PAYMENT_EXIT) {
          navigate("/contractor-payments");
        }
      }}
    />
  );
}

export function CreateHistoricalPayment() {
  const navigate = useNavigate();
  return (
    <BackToPayments>
      <ContractorManagement.CreateHistoricalPayment
        companyId={COMPANY_ID}
        onEvent={(type, payload) => {
          if (type === componentEvents.CONTRACTOR_HISTORICAL_PAYMENT_CREATED) {
            const { uuid } = payload as { uuid: string };
            navigate(`/contractor-payments/historical/${uuid}/summary`);
          }
        }}
      />
    </BackToPayments>
  );
}

export function HistoricalPaymentSummary() {
  const { paymentGroupId } = useParams<"paymentGroupId">();
  const navigate = useNavigate();
  return (
    <ContractorManagement.HistoricalPaymentSummary
      companyId={COMPANY_ID}
      paymentGroupId={paymentGroupId!}
      onEvent={(type) => {
        if (type === componentEvents.CONTRACTOR_HISTORICAL_PAYMENT_EXIT) {
          navigate("/contractor-payments");
        }
      }}
    />
  );
}

export function PaymentHistory() {
  const { paymentGroupId } = useParams<"paymentGroupId">();
  const navigate = useNavigate();
  return (
    <BackToPayments>
      <ContractorManagement.PaymentHistory
        paymentId={paymentGroupId!}
        onEvent={(type, payload) => {
          switch (type) {
            case componentEvents.CONTRACTOR_PAYMENT_VIEW_DETAILS: {
              const { contractorUuid } = payload as { contractorUuid: string };
              navigate(
                `/contractor-payments/${paymentGroupId}/contractors/${contractorUuid}`,
              );
              break;
            }
            case componentEvents.CONTRACTOR_PAYMENT_CANCEL:
              navigate("/contractor-payments");
              break;
          }
        }}
      />
    </BackToPayments>
  );
}

// PaymentStatement is read-only and emits no events of its own.
export function PaymentStatement() {
  const { paymentGroupId, contractorId } = useParams<
    "paymentGroupId" | "contractorId"
  >();
  return (
    <>
      <Link
        to={`/contractor-payments/${paymentGroupId}`}
        className={styles.backLink}
      >
        <span aria-hidden="true">&larr;</span>Back to payment
      </Link>
      <ContractorManagement.PaymentStatement
        paymentGroupId={paymentGroupId!}
        contractorUuid={contractorId!}
        onEvent={() => {}}
      />
    </>
  );
}

export function InformationRequestsPage() {
  const navigate = useNavigate();
  return (
    <InformationRequests.InformationRequestsFlow
      companyId={COMPANY_ID}
      withAlert={false}
      onEvent={(type) => {
        if (
          type === componentEvents.INFORMATION_REQUEST_FORM_DONE ||
          type === componentEvents.INFORMATION_REQUEST_FORM_CANCEL
        ) {
          navigate("/contractor-payments");
        }
      }}
    />
  );
}
