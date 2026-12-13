import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { resetPassword } from "../../api/authRequest";
import { passwordProblem } from "../../utils/password";
import AuthShell from "../../Components/Auth/AuthShell";
import PasswordRules from "../../Components/Auth/PasswordRules";
import TextField from "../../Components/common/TextField";

// Opened from the link in the password-reset email: /reset-password/:token
const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(password);
    if (problem) return setErrors({ password: problem });
    if (password !== confirm) return setErrors({ confirm: "The two passwords do not match" });

    setErrors({});
    setBusy(true);
    try {
      await resetPassword(token, password);
      toast.success("Password changed. Log in with the new one.");
      navigate("/auth", { replace: true });
    } catch (err) {
      setErrors({ submit: err?.message || "This reset link is invalid or has expired." });
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Choose a new password">
      <form onSubmit={submit} className="sn-form" noValidate>
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <PasswordRules password={password} />
        <TextField
          label="Type it again"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        {errors.submit && (
          <p className="sn-note bad" role="alert">
            {errors.submit}{" "}
            {/expired|invalid/i.test(errors.submit) && (
              <Link to="/forgot-password" className="sn-link">
                Get a new link
              </Link>
            )}
          </p>
        )}
        <button type="submit" className="sn-btn wide" disabled={busy}>
          {busy ? "Saving…" : "Save new password"}
        </button>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
