import { NavLink, Outlet } from "react-router-dom";
import { BackLink } from "../../../../../shared/BackLink/BackLink";
import styles from "./DashboardTabs.module.css";

const TABS = [
  { to: "basic-details", label: "Basic details" },
  { to: "job-and-pay", label: "Job and pay" },
  { to: "taxes", label: "Taxes" },
  { to: "documents", label: "Documents" },
];

export function DashboardTabs() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab;

  return (
    <div>
      <BackLink to="/employees">Back to employees</BackLink>
      <div className={styles.layout}>
        <nav className={styles.tabs} aria-label="Employee management">
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to} className={linkClass}>
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <Outlet />
      </div>
    </div>
  );
}
