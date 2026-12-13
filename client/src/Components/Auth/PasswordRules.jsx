import React from "react";
import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "../../utils/password";

// What a password needs, ticked off while it is typed.
const PasswordRules = ({ password }) => (
  <ul className="auth-rules" aria-label="Your password needs">
    {PASSWORD_RULES.map(({ label, ok }) => {
      const done = ok(password);
      const Icon = done ? Check : Circle;
      return (
        <li key={label} className={done ? "ok" : ""}>
          <Icon size={done ? 16 : 10} aria-hidden="true" /> {label}
          {done && <span className="sn-sr">(done)</span>}
        </li>
      );
    })}
  </ul>
);

export default PasswordRules;
