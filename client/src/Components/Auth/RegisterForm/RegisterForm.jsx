import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { registerUser } from "../../../actions/authAction";
import { passwordProblem } from "../../../utils/password";
import TextField from "../../common/TextField";
import PasswordRules from "../PasswordRules";

const EMPTY = { firstName: "", lastName: "", username: "", email: "", password: "" };

const check = (f) => {
  const e = {};
  if (!f.firstName.trim()) e.firstName = "Enter your first name";
  if (!f.lastName.trim()) e.lastName = "Enter your last name";
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(f.username)) e.username = "Use 3 to 20 letters, numbers or underscores";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter your full email address";
  const problem = passwordProblem(f.password);
  if (problem) e.password = problem;
  return e;
};

const RegisterForm = ({ onRegistrationSuccess }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const change = ({ target: { name, value } }) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "", submit: "" }));
  };
  const field = (name) => ({ name, value: form[name], onChange: change, error: errors[name] });

  const submit = async (e) => {
    e.preventDefault();
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const result = await dispatch(
      registerUser({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
      }),
    );
    if (!result.success) {
      setErrors({ submit: result.error || "Could not create your account. Please try again." });
      return;
    }
    toast.success("Account created. Log in to start.");
    onRegistrationSuccess?.();
  };

  return (
    <form onSubmit={submit} className="sn-form" noValidate>
      <div className="row">
        <TextField label="First name" autoComplete="given-name" {...field("firstName")} />
        <TextField label="Last name" autoComplete="family-name" {...field("lastName")} />
      </div>
      <TextField label="Username" autoComplete="username" autoCapitalize="none" hint="Other travellers see this name" {...field("username")} />
      <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
      <TextField label="Password" type="password" autoComplete="new-password" {...field("password")} />
      <PasswordRules password={form.password} />
      {errors.submit && (
        <p className="sn-note bad" role="alert">
          {errors.submit}
        </p>
      )}
      <button type="submit" className="sn-btn wide" disabled={loading}>
        {loading ? "Creating your account…" : "Create account"}
      </button>
    </form>
  );
};

export default RegisterForm;
