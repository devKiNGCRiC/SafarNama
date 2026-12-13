import React, { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Label, input, hint and error, wired together for screen readers.
// type="password" gets a show/hide button. `as` switches to a textarea or select.
const TextField = ({ label, hint, error, as: Tag = "input", type = "text", optional, children, ...rest }) => {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const note = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  const control = (
    <Tag
      id={id}
      className="sn-input"
      type={Tag === "input" ? (secret && shown ? "text" : type) : undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={note}
      {...rest}
    >
      {children}
    </Tag>
  );
  return (
    <div className="sn-field">
      <label htmlFor={id}>
        {label}
        {optional && <i> (optional)</i>}
      </label>
      {secret ? (
        <div className="sn-secret">
          {control}
          <button type="button" className="sn-iconbtn" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"}>
            {shown ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      ) : (
        control
      )}
      {error ? (
        <span id={`${id}-e`} className="error" role="alert">
          {error}
        </span>
      ) : (
        hint && <small id={`${id}-h`}>{hint}</small>
      )}
    </div>
  );
};

export default TextField;
