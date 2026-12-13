import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../../../actions/authAction";
import TextField from "../../common/TextField";

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ userIdentifier: "", password: "" });
  const [errors, setErrors] = useState({});

  const change = ({ target: { name, value } }) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "", submit: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const who = form.userIdentifier.trim();
    const found = {};
    if (!who) found.userIdentifier = "Enter your email or username";
    else if (who.includes("@") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(who)) found.userIdentifier = "That email does not look complete";
    if (!form.password) found.password = "Enter your password";
    setErrors(found);
    if (Object.keys(found).length) return;

    const result = await dispatch(loginUser({ userIdentifier: who, password: form.password }));
    if (!result.success) {
      setErrors({ submit: result.error || "Could not log you in. Please try again." });
      return;
    }
    toast.success("You are logged in");
    // back to the page they were trying to open (see ProtectedRoute), else Home
    const from = location.state?.from;
    navigate(from ? `${from.pathname}${from.search || ""}` : "/home", { replace: true });
  };

  return (
    <form onSubmit={submit} className="sn-form" noValidate>
      <TextField
        label="Email or username"
        name="userIdentifier"
        autoComplete="username"
        autoCapitalize="none"
        value={form.userIdentifier}
        onChange={change}
        error={errors.userIdentifier}
      />
      <TextField
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        value={form.password}
        onChange={change}
        error={errors.password}
      />
      {errors.submit && (
        <p className="sn-note bad" role="alert">
          {errors.submit}
        </p>
      )}
      <button type="submit" className="sn-btn wide" disabled={loading}>
        {loading ? "Logging in…" : "Log in"}
      </button>
      <div className="auth-row">
        <Link to="/forgot-password" className="sn-link">
          Forgot your password?
        </Link>
      </div>
    </form>
  );
};

export default LoginForm;
