import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import styles from "./BackLink.module.css";

type Props = {
  to: string;
  children: ReactNode;
};

export function BackLink({ to, children }: Props) {
  return (
    <Link to={to} className={styles.backLink}>
      <span aria-hidden="true">&larr;</span>
      {children}
    </Link>
  );
}
