import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";

export function Sidebar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.link} ${styles.linkActive}` : styles.link;

  return (
    <aside className={styles.sidebar}>
      <nav>
        <div className={styles.groupHeading}>Pay</div>
        <ul className={styles.list}>
          <li>
            <NavLink to="/run-payroll" className={linkClass}>
              Run Payroll
            </NavLink>
          </li>
          <li>
            <NavLink to="/contractor-payments" className={linkClass}>
              Pay contractors
            </NavLink>
          </li>
        </ul>
        <div className={styles.groupHeading}>People</div>
        <ul className={styles.list}>
          <li>
            <NavLink to="/employees" className={linkClass}>
              Employees
            </NavLink>
          </li>
          <li>
            <NavLink to="/contractors" className={linkClass}>
              Contractors
            </NavLink>
          </li>
        </ul>
        <div className={styles.groupHeading}>Manage company</div>
        <ul className={styles.list}>
          <li>
            <NavLink to="/company-settings" className={linkClass}>
              Company settings
            </NavLink>
          </li>
          <li>
            <NavLink to="/time-off" className={linkClass}>
              Time off policies
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
